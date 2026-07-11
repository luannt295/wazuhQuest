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

export class RevealFlagDto {
  @IsString()
  sessionId!: string;

  @IsString()
  decoder!: string;

  @IsString()
  ruleId!: string;

  @IsString()
  srcip!: string;

  @IsString()
  user!: string;

  @IsString()
  dirtySignal!: string;
}
