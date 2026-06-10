import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTaskDto, TaskResponseDto, UpdateTaskDto } from './task.dto';
import { TaskFacade, TaskResponse } from './task.facade';

@ApiTags('tasks')
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskFacade: TaskFacade) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma tarefa' })
  @ApiCreatedResponse({ type: TaskResponseDto })
  create(@Body() createTaskDto: CreateTaskDto): Promise<TaskResponse> {
    return this.taskFacade.create(createTaskDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista tarefas' })
  @ApiOkResponse({ type: TaskResponseDto, isArray: true })
  findAll(): Promise<TaskResponse[]> {
    return this.taskFacade.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca uma tarefa por ID' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: TaskResponseDto })
  @ApiNotFoundResponse({ description: 'Task not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<TaskResponse> {
    return this.taskFacade.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza uma tarefa' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: TaskResponseDto })
  @ApiNotFoundResponse({ description: 'Task not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponse> {
    return this.taskFacade.update(id, updateTaskDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove uma tarefa' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiNoContentResponse({ description: 'Tarefa removida' })
  @ApiNotFoundResponse({ description: 'Task not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.taskFacade.remove(id);
  }
}

@ApiTags('users')
@Controller('users/:userId/tasks')
export class UserTasksController {
  constructor(private readonly taskFacade: TaskFacade) {}

  @Get()
  @ApiOperation({ summary: 'Lista tarefas de um usuario' })
  @ApiParam({ name: 'userId', format: 'uuid' })
  @ApiOkResponse({ type: TaskResponseDto, isArray: true })
  @ApiNotFoundResponse({ description: 'User not found' })
  findByUserId(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<TaskResponse[]> {
    return this.taskFacade.findByUserId(userId);
  }
}
