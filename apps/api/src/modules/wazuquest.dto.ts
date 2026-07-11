import { IsObject, IsOptional, IsString } from 'class-validator';

export class CompleteLessonDto {
  @IsOptional()
  @IsObject()
  quizAnswers?: Record<string, string>;
}

export class StartChallengeDto {
  @IsOptional()
  @IsObject()
  state?: Record<string, unknown>;
}

export class SimulatorDto {
  @IsString()
  log!: string;

  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class SubmitFlagDto {
  @IsString()
  sessionId!: string;

  @IsString()
  flag!: string;
}
