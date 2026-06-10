from __future__ import annotations

from pathlib import Path
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "documentacao"
IMG_DIR = OUT_DIR / "imagens"
DOCX_PATH = OUT_DIR / "Documentacao_de_Projeto_Task_Management_v1.0.docx"
EXISTING_IMG_DIR = ROOT / "diagramas" / "imagens"

NAVY = "17365D"
BLUE = "2E74B5"
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
MID_GRAY = "667085"
WHITE = "FFFFFF"
BLACK = "1F2937"


def font(size: int, bold: bool = False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def centered_text(draw, box, text, fnt, fill=BLACK, max_chars=24):
    if isinstance(fill, str) and not fill.startswith("#") and len(fill) in (3, 6, 8):
        fill = f"#{fill}"
    lines = []
    for paragraph in text.split("\n"):
        lines.extend(wrap(paragraph, max_chars) or [""])
    line_height = fnt.size + 5 if hasattr(fnt, "size") else 20
    total = len(lines) * line_height
    y = box[1] + (box[3] - box[1] - total) / 2
    for line in lines:
        bounds = draw.textbbox((0, 0), line, font=fnt)
        x = box[0] + (box[2] - box[0] - (bounds[2] - bounds[0])) / 2
        draw.text((x, y), line, font=fnt, fill=fill)
        y += line_height


def box(draw, xy, text, fill=WHITE, outline=NAVY, radius=12, title=False):
    draw.rounded_rectangle(xy, radius=radius, fill=f"#{fill}", outline=f"#{outline}", width=3)
    centered_text(draw, xy, text, font(24 if title else 21, title), max_chars=24)


def arrow(draw, start, end, label=None, color=NAVY, width=3):
    draw.line([start, end], fill=f"#{color}", width=width)
    x2, y2 = end
    x1, y1 = start
    dx, dy = x2 - x1, y2 - y1
    length = max((dx * dx + dy * dy) ** 0.5, 1)
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    size = 12
    points = [
        (x2, y2),
        (x2 - ux * size + px * size * 0.55, y2 - uy * size + py * size * 0.55),
        (x2 - ux * size - px * size * 0.55, y2 - uy * size - py * size * 0.55),
    ]
    draw.polygon(points, fill=f"#{color}")
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        label_font = font(16)
        bounds = draw.textbbox((0, 0), label, font=label_font)
        label_width = bounds[2] - bounds[0]
        label_height = bounds[3] - bounds[1]
        label_box = (mx - label_width / 2 - 7, my - label_height - 10, mx + label_width / 2 + 7, my + 6)
        draw.rounded_rectangle(label_box, radius=5, fill="#FFFFFF")
        draw.text((mx - label_width / 2, my - label_height - 7), label, font=label_font, fill=f"#{BLACK}")


def canvas(title, size=(1600, 980)):
    img = Image.new("RGB", size, "white")
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, size[0], 82), fill=f"#{NAVY}")
    draw.text((45, 22), title, font=font(30, True), fill="white")
    return img, draw


def save_sequence(filename, title, participants, messages):
    img, draw = canvas(title, (1800, 1120))
    margin = 120
    usable = 1800 - margin * 2
    gap = usable / (len(participants) - 1)
    xs = [margin + gap * i for i in range(len(participants))]
    for x, participant in zip(xs, participants):
        box(draw, (x - 95, 110, x + 95, 180), participant, fill=LIGHT_BLUE, title=True)
        draw.line((x, 180, x, 1060), fill="#98A2B3", width=2)
    y = 235
    for source, target, label in messages:
        start = (xs[source], y)
        end = (xs[target], y)
        arrow(draw, start, end, label=label, width=2)
        y += 68
    path = IMG_DIR / filename
    img.save(path)
    return path


def save_deployment():
    img, draw = canvas("Diagrama de Implantacao", (1700, 1050))
    box(draw, (70, 170, 310, 310), "Navegador\nUsuario", fill=LIGHT_BLUE, title=True)
    draw.rounded_rectangle((390, 120, 1600, 940), radius=24, fill="#F8FAFC", outline=f"#{NAVY}", width=4)
    draw.text((425, 145), "Host Docker Compose", font=font(27, True), fill=f"#{NAVY}")
    nodes = {
        "Frontend\nReact/Vite\n:5173": (460, 240, 760, 390),
        "API NestJS\n:3000": (910, 240, 1210, 390),
        "Email Worker": (910, 520, 1210, 670),
        "PostgreSQL 16\n:5432": (1280, 240, 1570, 390),
        "LocalStack SQS\n:4566": (1280, 520, 1570, 670),
        "EmailJS\nExterno": (460, 720, 760, 870),
    }
    for label, xy in nodes.items():
        box(draw, xy, label, fill=WHITE if "Externo" not in label else LIGHT_BLUE, title=True)
    arrow(draw, (310, 240), (460, 315), "HTTP")
    arrow(draw, (760, 315), (910, 315), "REST/JSON")
    arrow(draw, (1210, 300), (1280, 300), "SQL")
    arrow(draw, (1210, 360), (1280, 560), "SendMessage")
    arrow(draw, (1280, 630), (1210, 620), "Receive/Delete")
    arrow(draw, (1210, 540), (1280, 350), "SQL")
    arrow(draw, (910, 625), (760, 790), "HTTPS")
    path = IMG_DIR / "deployment.png"
    img.save(path)
    return path


def save_communication():
    img, draw = canvas("Diagrama de Comunicacao - Criar Tarefa", (1700, 1050))
    nodes = [
        ("Usuario", (70, 190, 300, 310)),
        ("Frontend", (380, 190, 640, 310)),
        ("TaskController", (730, 190, 1030, 310)),
        ("TaskFacade", (1140, 190, 1420, 310)),
        ("UsersService", (1140, 470, 1420, 590)),
        ("TaskService", (730, 470, 1030, 590)),
        ("PostgreSQL", (380, 710, 640, 830)),
        ("TaskEventsProducer", (730, 710, 1030, 830)),
        ("SQS FIFO", (1140, 710, 1420, 830)),
    ]
    centers = {}
    for label, xy in nodes:
        box(draw, xy, label, fill=LIGHT_BLUE if label in {"Usuario", "Frontend"} else WHITE, title=True)
        centers[label] = ((xy[0] + xy[2]) / 2, (xy[1] + xy[3]) / 2)
    links = [
        ((300, 250), (380, 250), "1. preencher"),
        ((640, 250), (730, 250), "2. POST /tasks"),
        ((1030, 250), (1140, 250), "3. create"),
        ((1280, 310), (1280, 470), "3.1 validar usuario"),
        ((1140, 300), (1030, 500), "3.2 criar"),
        ((1140, 560), (640, 740), "3.1.1 SELECT"),
        ((800, 590), (600, 710), "3.2.1 INSERT"),
        ((1180, 310), (980, 710), "3.3 publicar"),
        ((1030, 770), (1140, 770), "3.3.1 SendMessage"),
    ]
    for start, end, label in links:
        arrow(draw, start, end, label, width=2)
    path = IMG_DIR / "communication-create-task.png"
    img.save(path)
    return path


def save_state():
    img, draw = canvas("Diagrama de Estados da Tarefa", (1500, 900))
    draw.ellipse((80, 390, 120, 430), fill=f"#{NAVY}")
    box(draw, (260, 340, 520, 480), "TO_DO\nPendente", fill=LIGHT_BLUE, title=True)
    box(draw, (650, 340, 950, 480), "IN_PROGRESS\nEm andamento", fill=LIGHT_BLUE, title=True)
    box(draw, (1090, 340, 1350, 480), "DONE\nConcluida", fill=LIGHT_BLUE, title=True)
    draw.ellipse((1390, 390, 1440, 440), outline=f"#{NAVY}", width=4)
    draw.ellipse((1403, 403, 1427, 427), fill=f"#{NAVY}")
    arrow(draw, (120, 410), (260, 410), "criar")
    arrow(draw, (520, 385), (650, 385), "iniciar")
    arrow(draw, (650, 445), (520, 445), "pausar")
    arrow(draw, (950, 385), (1090, 385), "concluir")
    arrow(draw, (1090, 445), (950, 445), "reabrir")
    arrow(draw, (520, 520), (1090, 520), "concluir diretamente")
    arrow(draw, (1350, 410), (1390, 410), "remover")
    draw.text((275, 650), "Qualquer estado pode terminar pela remocao da tarefa.", font=font(23), fill=f"#{MID_GRAY}")
    path = IMG_DIR / "task-state.png"
    img.save(path)
    return path


def save_erd():
    img, draw = canvas("Modelo de Dados Relacional", (1500, 950))
    user_xy = (130, 190, 620, 700)
    task_xy = (870, 150, 1370, 760)
    for xy, title, rows in [
        (user_xy, "user", ["PK id: uuid", "UQ username: varchar(256)", "UQ email: varchar(256)", "password_hash: varchar(256)"]),
        (task_xy, "task", ["PK id: uuid", "title: varchar(256)", "description: varchar(512), NULL", "status: varchar(50)", "expiration_date: timestamptz", "FK user_id: uuid, NULL"]),
    ]:
        draw.rounded_rectangle(xy, radius=16, fill="white", outline=f"#{NAVY}", width=4)
        draw.rectangle((xy[0], xy[1], xy[2], xy[1] + 80), fill=f"#{NAVY}")
        centered_text(draw, (xy[0], xy[1], xy[2], xy[1] + 80), title, font(28, True), fill=WHITE)
        y = xy[1] + 115
        for row in rows:
            draw.text((xy[0] + 35, y), row, font=font(22), fill=f"#{BLACK}")
            y += 72
    arrow(draw, (620, 440), (870, 440), "1 : N", width=4)
    draw.text((520, 800), "FK task.user_id -> user.id | ON DELETE CASCADE", font=font(23, True), fill=f"#{NAVY}")
    path = IMG_DIR / "data-model.png"
    img.save(path)
    return path


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_run(run, size=None, bold=None, color=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    if size:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Pagina ")
    set_run(run, size=9, color=MID_GRAY)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    paragraph._p.append(fld)


def configure_doc(doc):
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)
    for style_name, size, color, before, after in [
        ("Normal", 11, BLACK, 0, 6),
        ("Heading 1", 16, BLUE, 16, 8),
        ("Heading 2", 13, BLUE, 12, 6),
        ("Heading 3", 12, NAVY, 8, 4),
    ]:
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.line_spacing = 1.1
    for section in doc.sections:
        add_page_number(section.footer.paragraphs[0])


def add_para(doc, text="", bold=False, italic=False, color=None, align=None, after=6, size=11):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.1
    r = p.add_run(text)
    set_run(r, size=size, bold=bold, italic=italic, color=color or BLACK)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        r = p.add_run(item)
        set_run(r, size=11, color=BLACK)


def add_table(doc, headers, rows, widths=None, font_size=9):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.style = "Table Grid"
    header_tr_pr = table.rows[0]._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    header_tr_pr.append(tbl_header)
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        set_cell_shading(cell, LIGHT_BLUE)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_margins(cell)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(header)
        set_run(r, size=font_size, bold=True, color=NAVY)
    for row in rows:
        cells = table.add_row().cells
        for idx, value in enumerate(row):
            cell = cells[idx]
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            r = p.add_run(str(value))
            set_run(r, size=font_size, color=BLACK)
    if widths:
        for row in table.rows:
            for idx, width in enumerate(widths):
                row.cells[idx].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return table


def add_caption(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_run(r, size=9, italic=True, color=MID_GRAY)


def add_figure(doc, path, caption, width=6.3):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    shape = p.add_run().add_picture(str(path), width=Inches(width))
    doc_pr = shape._inline.docPr
    doc_pr.set("descr", caption)
    doc_pr.set("title", caption.split(" - ", 1)[-1].rstrip("."))
    add_caption(doc, caption)


def add_landscape_figure(doc, path, caption, width=8.8):
    landscape = doc.add_section(WD_SECTION.NEW_PAGE)
    landscape.orientation = WD_ORIENT.LANDSCAPE
    landscape.page_width, landscape.page_height = landscape.page_height, landscape.page_width
    landscape.top_margin = Inches(0.65)
    landscape.bottom_margin = Inches(0.65)
    landscape.left_margin = Inches(0.75)
    landscape.right_margin = Inches(0.75)
    add_figure(doc, path, caption, width)
    portrait = doc.add_section(WD_SECTION.NEW_PAGE)
    portrait.orientation = WD_ORIENT.PORTRAIT
    portrait.page_width, portrait.page_height = portrait.page_height, portrait.page_width
    portrait.top_margin = Inches(1)
    portrait.bottom_margin = Inches(1)
    portrait.left_margin = Inches(1)
    portrait.right_margin = Inches(1)


def add_contract(doc, operation, references, preconditions, postconditions):
    doc.add_heading(f"Contrato: {operation}", level=3)
    rows = [
        ("Operacao", operation),
        ("Referencias cruzadas", references),
        ("Pre-condicoes", preconditions),
        ("Pos-condicoes", postconditions),
    ]
    add_table(doc, ["Campo", "Descricao"], rows, widths=[1.7, 4.8], font_size=9)


def add_toc(doc):
    p = doc.add_paragraph()
    run = p.add_run()
    fld_char = OxmlElement("w:fldChar")
    fld_char.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    sep = OxmlElement("w:fldChar")
    sep.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "Atualize o sumario no Word: clique com o botao direito e selecione Atualizar Campo."
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    for el in [fld_char, instr, sep, text, end]:
        run._r.append(el)


def build_document(diagrams):
    doc = Document()
    configure_doc(doc)
    section = doc.sections[0]
    section.different_first_page_header_footer = True

    add_para(doc, "DOCUMENTACAO DE PROJETO", bold=True, color=BLUE, align=WD_ALIGN_PARAGRAPH.CENTER, after=24, size=13)
    add_para(doc, "Task Management", bold=True, color=NAVY, align=WD_ALIGN_PARAGRAPH.CENTER, after=8, size=30)
    add_para(doc, "Sistema de Gerenciamento de Usuarios e Tarefas", color=MID_GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, after=32, size=15)
    add_para(doc, "Versao 1.0", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=80, size=13)
    add_para(doc, "Projeto de sistema elaborado pelo aluno Allan Mateus Arruda", align=WD_ALIGN_PARAGRAPH.CENTER, after=5, size=11)
    add_para(doc, "como parte da disciplina Projeto de Software.", align=WD_ALIGN_PARAGRAPH.CENTER, after=80, size=11)
    add_para(doc, "Data de criacao: 10 de junho de 2026", color=MID_GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, after=8, size=10)
    add_para(doc, "Tecnologias centrais: NestJS, React, TypeORM, PostgreSQL, SQS e Docker Compose", color=MID_GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, size=10)
    doc.add_page_break()

    doc.add_heading("Tabela de Conteudo", level=1)
    add_toc(doc)
    doc.add_page_break()
    doc.add_heading("Historico de Revisoes", level=1)
    add_table(doc, ["Nome", "Data", "Razoes para Mudanca", "Versao"], [
        ("Allan Mateus Arruda", "10/06/2026", "Criacao da documentacao de projeto com base no codigo-fonte.", "1.0"),
    ], widths=[1.6, 1.1, 2.9, 0.8], font_size=9)

    doc.add_heading("1. Introducao", level=1)
    add_para(doc, "Este documento agrega a elaboracao e a revisao dos modelos de dominio, requisitos, projeto e dados do sistema Task Management. A documentacao foi produzida a partir do comportamento implementado no repositorio e representa a versao 1.0 do sistema.")
    add_para(doc, "O sistema oferece uma aplicacao web e uma API REST para cadastrar usuarios, gerenciar tarefas vinculadas, acompanhar status e vencimentos e disparar notificacoes assincronas de novas tarefas por email.")
    doc.add_heading("1.1 Escopo", level=2)
    add_bullets(doc, [
        "Cadastro, consulta, alteracao e remocao de usuarios.",
        "Cadastro, consulta, alteracao e remocao de tarefas vinculadas a usuarios.",
        "Visualizacao de dashboard com indicadores e proximos vencimentos.",
        "Publicacao de evento task.created em fila SQS FIFO e envio assincrono de email.",
        "Persistencia relacional em PostgreSQL por meio do TypeORM.",
    ])
    doc.add_heading("1.2 Premissas e Limitacoes Conhecidas", level=2)
    add_bullets(doc, [
        "A versao atual nao possui autenticacao ou autorizacao; qualquer cliente com acesso a API pode operar os cadastros.",
        "O hash SHA-256 usado para senhas e didatico e deve ser substituido por bcrypt ou Argon2 em producao.",
        "A publicacao do evento de nova tarefa e tolerante a falha: a tarefa permanece criada mesmo se a fila estiver indisponivel.",
        "O worker nao possui DLQ nem politica explicita de retentativas alem do comportamento de visibilidade da SQS.",
        "O DTO aceita alteracao de email, mas UsersService.update nao aplica o novo email na implementacao atual.",
    ])

    doc.add_heading("2. Modelos de Usuario e Requisitos", level=1)
    doc.add_heading("2.1 Descricao de Atores", level=2)
    add_table(doc, ["Ator", "Descricao", "Interacoes principais"], [
        ("Usuario do sistema", "Pessoa que utiliza o frontend ou um cliente HTTP.", "Gerencia usuarios e tarefas; consulta dashboard e Swagger."),
        ("Desenvolvedor/API Client", "Consumidor tecnico da API REST.", "Envia requisicoes JSON, consulta respostas e documentacao Swagger."),
        ("Email Worker", "Processo assincrono executado separadamente da API.", "Consome task.created, consulta dados e solicita envio de email."),
        ("EmailJS", "Servico externo de email transacional.", "Recebe os parametros do template e envia a notificacao."),
        ("Administrador de infraestrutura", "Responsavel pela execucao dos containers e configuracoes.", "Configura ambiente, migrations, banco, fila e credenciais."),
    ], widths=[1.35, 2.35, 2.8], font_size=8.5)

    doc.add_heading("2.2 Modelo de Casos de Uso e Historias de Usuarios", level=2)
    add_landscape_figure(doc, EXISTING_IMG_DIR / "task_management_use_case.png", "Figura 1 - Diagrama de casos de uso do Task Management.")
    add_table(doc, ["ID", "Caso de uso", "Ator principal", "Resultado esperado"], [
        ("UC-01", "Criar usuario", "Usuario do sistema", "Usuario persistido sem exposicao da senha."),
        ("UC-02", "Listar/consultar usuarios", "Usuario do sistema", "Usuarios ordenados por nome."),
        ("UC-03", "Atualizar usuario", "Usuario do sistema", "Dados permitidos alterados."),
        ("UC-04", "Remover usuario", "Usuario do sistema", "Usuario e tarefas vinculadas removidos."),
        ("UC-05", "Criar tarefa", "Usuario do sistema", "Tarefa vinculada e evento publicado."),
        ("UC-06", "Listar/consultar tarefas", "Usuario do sistema", "Tarefas ordenadas por vencimento."),
        ("UC-07", "Atualizar tarefa", "Usuario do sistema", "Dados e status alterados."),
        ("UC-08", "Remover tarefa", "Usuario do sistema", "Tarefa removida."),
        ("UC-09", "Listar tarefas por usuario", "Usuario do sistema", "Tarefas do usuario informado."),
        ("UC-10", "Notificar nova tarefa", "Email Worker", "Email solicitado ao EmailJS."),
        ("UC-11", "Consultar dashboard", "Usuario do sistema", "Indicadores e proximas tarefas exibidos."),
    ], widths=[0.65, 1.65, 1.5, 2.7], font_size=8)
    doc.add_heading("Historias de Usuario", level=3)
    add_table(doc, ["ID", "Historia", "Criterios de aceitacao resumidos"], [
        ("HU-01", "Como operador, quero cadastrar usuarios para atribuir tarefas.", "Nome, email e senha validos; username e email unicos; resposta sem password_hash."),
        ("HU-02", "Como operador, quero criar uma tarefa para um usuario existente.", "Usuario validado; vencimento valido; status opcional inicia em TO_DO; evento task.created publicado."),
        ("HU-03", "Como operador, quero atualizar o status para acompanhar o andamento.", "Somente TO_DO, IN_PROGRESS ou DONE; tarefa inexistente retorna 404."),
        ("HU-04", "Como operador, quero visualizar tarefas de um usuario.", "Usuario deve existir; lista ordenada por vencimento."),
        ("HU-05", "Como usuario cadastrado, quero receber email ao ganhar uma tarefa.", "Worker consome evento, consulta usuario/tarefa e chama EmailJS quando configurado."),
    ], widths=[0.7, 2.75, 3.15], font_size=8)

    doc.add_heading("2.3 Diagramas de Sequencia do Sistema e Contratos de Operacao", level=2)
    add_landscape_figure(doc, diagrams["seq_user"], "Figura 2 - SSD para criacao de usuario.")
    add_contract(doc, "POST /users", "UC-01, HU-01", "Payload contem username, email valido e senha com pelo menos 6 caracteres.", "Usuario e criado com UUID; senha e transformada em hash; username e email permanecem unicos; resposta 201 nao expoe password_hash.")
    add_landscape_figure(doc, diagrams["seq_task"], "Figura 3 - SSD para criacao de tarefa e notificacao.")
    add_contract(doc, "POST /tasks", "UC-05, UC-10, HU-02, HU-05", "Payload valido; userId referencia usuario existente; expirationDate e uma data ISO valida.", "Tarefa e persistida; evento task.created e tentado na SQS FIFO; resposta 201 retorna a tarefa. Falha da fila nao desfaz a criacao.")
    add_landscape_figure(doc, diagrams["seq_update"], "Figura 4 - SSD para atualizacao de tarefa.")
    add_contract(doc, "PATCH /tasks/:id", "UC-07, HU-03", "ID e UUID valido; tarefa existe; se userId for informado, usuario de destino existe.", "Campos informados sao mesclados e persistidos; status permanece em valor aceito; resposta 200 retorna a tarefa atualizada.")

    doc.add_heading("3. Modelos de Projeto", level=1)
    doc.add_heading("3.1 Arquitetura", level=2)
    add_para(doc, "A solucao combina uma arquitetura web cliente-servidor com backend organizado em camadas e um fluxo assincrono orientado a eventos. No backend, Controllers recebem requisicoes, Facades coordenam casos de uso, Services concentram persistencia e regras, Repositories TypeORM acessam o PostgreSQL e Mappers convertem entidades em DTOs de resposta.")
    add_landscape_figure(doc, EXISTING_IMG_DIR / "task_management_architecture.png", "Figura 5 - Arquitetura geral do sistema.")
    add_table(doc, ["Camada/Elemento", "Responsabilidade"], [
        ("Frontend React", "Interface web, filtros locais, formularios, dashboard e consumo REST via RTK Query."),
        ("Controllers", "Exposicao HTTP, parametros, status codes e integracao Swagger."),
        ("Facades", "Coordenacao dos casos de uso, validacoes entre modulos e mapeamento de resposta."),
        ("Services", "Operacoes de dominio ligadas a persistencia e tratamento de nao encontrado/conflito."),
        ("Repositories/TypeORM", "Mapeamento objeto-relacional e execucao de consultas SQL."),
        ("SQS FIFO + Worker", "Desacoplamento e processamento assincrono da notificacao."),
    ], widths=[1.8, 4.7], font_size=9)

    doc.add_heading("3.2 Diagramas de Componentes e Implantacao", level=2)
    add_landscape_figure(doc, EXISTING_IMG_DIR / "task_management_components.png", "Figura 6 - Diagrama de componentes.")
    add_landscape_figure(doc, diagrams["deployment"], "Figura 7 - Diagrama de implantacao em Docker Compose.")
    add_para(doc, "Na implantacao local, frontend, API, worker, PostgreSQL e LocalStack executam em containers separados na mesma rede do Docker Compose. O EmailJS permanece externo e e acessado pelo worker via HTTPS.")

    doc.add_heading("3.3 Diagrama de Classes", level=2)
    add_landscape_figure(doc, EXISTING_IMG_DIR / "task_management_class.png", "Figura 8 - Diagrama de classes da API.")
    add_para(doc, "As entidades UserEntity e TaskEntity representam o modelo persistente. DTOs definem os contratos HTTP; Facades e Services separam coordenacao de caso de uso e acesso ao dominio; Mappers impedem que entidades sejam expostas diretamente.")

    doc.add_heading("3.4 Diagramas de Sequencia", level=2)
    add_para(doc, "Os diagramas desta secao detalham a realizacao interna de tres casos de uso centrais.")
    add_landscape_figure(doc, diagrams["seq_user"], "Figura 9 - Realizacao interna de UC-01 Criar usuario.")
    add_landscape_figure(doc, diagrams["seq_task"], "Figura 10 - Realizacao interna de UC-05/UC-10 Criar tarefa e notificar.")
    add_landscape_figure(doc, diagrams["seq_update"], "Figura 11 - Realizacao interna de UC-07 Atualizar tarefa.")

    doc.add_heading("3.5 Diagramas de Comunicacao", level=2)
    add_landscape_figure(doc, diagrams["communication"], "Figura 12 - Comunicacao entre objetos para criar uma tarefa.")
    add_para(doc, "A numeracao das mensagens evidencia a ordem de colaboracao: o frontend aciona o controller; a facade valida o usuario, cria a tarefa e publica o evento; services e producer encapsulam as integracoes.")

    doc.add_heading("3.6 Diagramas de Estados", level=2)
    add_landscape_figure(doc, diagrams["state"], "Figura 13 - Estados e transicoes de uma tarefa.")
    add_para(doc, "O sistema aceita atualizacao livre entre os tres valores do enum TaskStatus. O diagrama representa as transicoes operacionais esperadas, embora a API atual nao imponha uma maquina de estados restritiva.")

    doc.add_heading("4. Modelos de Dados", level=1)
    add_landscape_figure(doc, diagrams["erd"], "Figura 14 - Esquema relacional e cardinalidade.")
    doc.add_heading("4.1 Esquema do Banco de Dados", level=2)
    add_table(doc, ["Tabela", "Coluna", "Tipo/Restricao", "Mapeamento objeto"], [
        ("user", "id", "uuid, PK, uuid_generate_v4()", "UserEntity.id"),
        ("user", "username", "varchar(256), NOT NULL, UNIQUE", "UserEntity.username"),
        ("user", "email", "varchar(256), NOT NULL, UNIQUE", "UserEntity.email"),
        ("user", "password_hash", "varchar(256), NOT NULL", "UserEntity.passwordHash"),
        ("task", "id", "uuid, PK, uuid_generate_v4()", "TaskEntity.id"),
        ("task", "title", "varchar(256), NOT NULL", "TaskEntity.title"),
        ("task", "description", "varchar(512), NULL", "TaskEntity.description"),
        ("task", "status", "varchar(50), default TO_DO", "TaskEntity.status / TaskStatus"),
        ("task", "expiration_date", "timestamptz, NOT NULL", "TaskEntity.expirationDate"),
        ("task", "user_id", "uuid, FK, NULL, indice", "TaskEntity.userId / user"),
    ], widths=[0.8, 1.4, 2.45, 1.85], font_size=7.8)
    doc.add_heading("4.2 Estrategia de Mapeamento Objeto-Relacional", level=2)
    add_bullets(doc, [
        "TypeORM Data Mapper: entidades usam decorators para mapear tabelas e colunas.",
        "Relacionamento UserEntity 1 para N TaskEntity, com ManyToOne no lado da tarefa e OneToMany no usuario.",
        "A coluna task.user_id usa JoinColumn e chave estrangeira com ON DELETE CASCADE.",
        "DTOs de entrada sao validados por class-validator e convertidos para tipos de dominio pelas Facades.",
        "Mappers produzem DTOs de resposta e evitam exposicao de password_hash e detalhes internos.",
        "Migrations versionam a criacao das tabelas, a chave estrangeira e a coluna de email; synchronize permanece desabilitado.",
    ])
    doc.add_heading("4.3 Integridade, Consistencia e Eventos", level=2)
    add_para(doc, "As restricoes UNIQUE de username e email sao convertidas em resposta de conflito HTTP 409. IDs invalidos sao rejeitados pelo ParseUUIDPipe e recursos inexistentes geram HTTP 404. A criacao da tarefa e a publicacao do evento nao participam da mesma transacao: existe consistencia eventual para notificacoes.")
    add_table(doc, ["Regra", "Implementacao", "Efeito"], [
        ("Usuario unico", "UNIQUE(username), UNIQUE(email)", "Duplicidade gera conflito."),
        ("Tarefa vinculada", "Validacao previa de userId + FK", "Impede referencia a usuario inexistente no fluxo normal."),
        ("Exclusao em cascata", "FK task_user_fk ON DELETE CASCADE", "Excluir usuario remove tarefas vinculadas."),
        ("Ordenacao", "Queries order by username/expirationDate", "Listas previsiveis para a interface."),
        ("Evento FIFO", "groupId=userId; deduplicationId=taskId", "Ordem por usuario e reducao de duplicidade na janela FIFO."),
    ], widths=[1.35, 2.65, 2.5], font_size=8.5)

    doc.add_heading("5. Rastreabilidade e Conclusao", level=1)
    add_table(doc, ["Requisito/Caso", "Componentes principais", "Dados envolvidos"], [
        ("UC-01 Criar usuario", "UsersController, UsersFacade, PasswordHasher, UsersService", "user"),
        ("UC-05 Criar tarefa", "TaskController, TaskFacade, UsersService, TaskService, TaskEventsProducer", "task, user, SQS"),
        ("UC-07 Atualizar tarefa", "TaskController, TaskFacade, TaskService", "task"),
        ("UC-09 Listar por usuario", "UserTasksController, TaskFacade, UsersService, TaskService", "user, task"),
        ("UC-10 Notificar", "SqsService, EmailWorker, EmailService", "SQS, user, task, EmailJS"),
        ("UC-11 Dashboard", "React DashboardPage, RTK Query", "GET /users, GET /tasks"),
    ], widths=[1.45, 3.2, 1.85], font_size=8.3)
    add_para(doc, "A versao 1.0 atende ao escopo principal de gerenciamento de usuarios e tarefas e demonstra separacao em camadas, persistencia relacional, interface web e integracao assincrona. Para evolucao, recomenda-se priorizar autenticacao, hash de senha apropriado, cobertura de testes, tratamento robusto de mensagens e correcao da atualizacao de email.")

    for section in doc.sections:
        if not section.footer.paragraphs[0].text:
            add_page_number(section.footer.paragraphs[0])
    doc.core_properties.title = "Documentacao de Projeto - Task Management"
    doc.core_properties.author = "Allan Mateus Arruda"
    doc.core_properties.subject = "Projeto de Software"
    doc.core_properties.comments = "Gerado a partir do codigo-fonte do projeto Task Management."
    doc.save(DOCX_PATH)


def main():
    OUT_DIR.mkdir(exist_ok=True)
    IMG_DIR.mkdir(exist_ok=True)
    diagrams = {
        "seq_user": save_sequence(
            "sequence-create-user.png",
            "SD-01 - Criar Usuario",
            ["Usuario", "Frontend", "Controller", "Facade", "Hasher", "Service", "PostgreSQL"],
            [(0, 1, "preenche"), (1, 2, "POST /users"), (2, 3, "create(dto)"), (3, 4, "hash"), (3, 5, "create(input)"), (5, 6, "INSERT"), (6, 5, "entity"), (5, 3, "entity"), (3, 2, "response DTO"), (2, 1, "201 Created")],
        ),
        "seq_task": save_sequence(
            "sequence-create-task.png",
            "SD-02 - Criar Tarefa e Notificar",
            ["Usuario", "Frontend", "Controller", "Facade", "Services/DB", "SQS FIFO", "Email Worker", "EmailJS"],
            [(0, 1, "preenche"), (1, 2, "POST /tasks"), (2, 3, "create(dto)"), (3, 4, "validar user"), (3, 4, "INSERT task"), (3, 5, "task.created"), (3, 2, "response DTO"), (2, 1, "201 Created"), (5, 6, "ReceiveMessage"), (6, 4, "buscar dados"), (6, 7, "send email"), (6, 5, "DeleteMessage")],
        ),
        "seq_update": save_sequence(
            "sequence-update-task.png",
            "SD-03 - Atualizar Tarefa",
            ["Usuario", "Frontend", "Controller", "Facade", "UsersService", "TaskService", "PostgreSQL"],
            [(0, 1, "altera tarefa"), (1, 2, "PATCH /tasks/:id"), (2, 3, "update(id,dto)"), (3, 4, "validar userId?"), (3, 5, "update"), (5, 6, "SELECT"), (5, 6, "UPDATE"), (5, 3, "entity"), (3, 2, "response DTO"), (2, 1, "200 OK")],
        ),
        "deployment": save_deployment(),
        "communication": save_communication(),
        "state": save_state(),
        "erd": save_erd(),
    }
    build_document(diagrams)
    print(DOCX_PATH)


if __name__ == "__main__":
    main()
