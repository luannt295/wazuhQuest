import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard, type AuthenticatedRequest } from './auth.guard.js';
import { CompleteLessonDto, RevealFlagDto, SimulatorDto, SubmitFlagDto } from './wazuquest.dto.js';
import { WazuQuestService } from './wazuquest.service.js';

@Controller()
export class WazuQuestController {
  constructor(private readonly service: WazuQuestService) {}

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  dashboard(@Req() request: AuthenticatedRequest) {
    return this.service.dashboard(request.user.sub);
  }

  @Get('paths')
  paths() {
    return this.service.paths();
  }

  @Get('paths/:slug')
  path(@Param('slug') slug: string) {
    return this.service.path(slug, '');
  }

  @Get('lessons/:slug')
  lesson(@Param('slug') slug: string) {
    return this.service.lesson(slug, '');
  }

  @Post('lessons/:slug/complete')
  @UseGuards(JwtAuthGuard)
  completeLesson(@Param('slug') slug: string, @Req() request: AuthenticatedRequest, @Body() _body: CompleteLessonDto) {
    return this.service.completeLesson(request.user.sub, slug);
  }

  @Post('challenges/:slug/start')
  @UseGuards(JwtAuthGuard)
  startChallenge(@Param('slug') slug: string, @Req() request: AuthenticatedRequest) {
    return this.service.startChallenge(request.user.sub, slug);
  }

  @Post('challenges/:slug/hints/:level')
  @UseGuards(JwtAuthGuard)
  hint(@Param('slug') slug: string, @Param('level', ParseIntPipe) level: number, @Req() request: AuthenticatedRequest) {
    return this.service.useHint(request.user.sub, slug, level);
  }

  @Post('simulator/logtest')
  simulate(@Body() body: SimulatorDto) {
    return this.service.simulate('', body.log, body.sessionId);
  }

  @Post('challenges/:slug/submit-flag')
  @UseGuards(JwtAuthGuard)
  submitFlag(@Param('slug') slug: string, @Body() body: SubmitFlagDto, @Req() request: AuthenticatedRequest & Request) {
    return this.service.submitFlag(
      request.user.sub,
      slug,
      body.sessionId,
      body.flag,
      request.headers['user-agent'],
      request.ip
    );
  }

  @Post('challenges/:slug/reveal-flag')
  @UseGuards(JwtAuthGuard)
  revealFlag(@Param('slug') slug: string, @Body() body: RevealFlagDto, @Req() request: AuthenticatedRequest) {
    return this.service.revealFlag(request.user.sub, slug, body);
  }

  @Get('leaderboard')
  @UseGuards(JwtAuthGuard)
  leaderboard() {
    return this.service.leaderboard();
  }

  @Get('admin/content')
  @UseGuards(JwtAuthGuard)
  adminContent() {
    return this.service.adminContent();
  }
}
