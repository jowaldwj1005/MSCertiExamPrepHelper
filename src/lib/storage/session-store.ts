import type { Session, QuizSession, SimulationSession } from '@/types/session';
import { getItem, setItem } from './local-storage';

const SESSIONS_KEY = 'sessions';

export function getAllSessions(): Session[] {
  return getItem<Session[]>(SESSIONS_KEY) ?? [];
}

export function saveSession(session: Session): void {
  const sessions = getAllSessions();
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.push(session);
  }
  setItem(SESSIONS_KEY, sessions);
}

export function getSessionsByExam(examId: string): Session[] {
  return getAllSessions().filter((s) => s.examId === examId);
}

export function getQuizSessions(examId: string): QuizSession[] {
  return getSessionsByExam(examId).filter(
    (s): s is QuizSession => s.mode !== 'simulation'
  );
}

export function getSimulationSessions(examId: string): SimulationSession[] {
  return getSessionsByExam(examId).filter(
    (s): s is SimulationSession => s.mode === 'simulation'
  );
}

export function deleteSession(sessionId: string): void {
  const sessions = getAllSessions().filter((s) => s.id !== sessionId);
  setItem(SESSIONS_KEY, sessions);
}
