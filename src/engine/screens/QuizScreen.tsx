import { Screen, usePhone } from '../ui/parts';
import { useLesson } from '../context';
import type { ScreenProps } from '../types';

export function QuizScreen({ page }: ScreenProps) {
  const { lesson, quiz: { at, setAt, answers, setAnswers } } = useLesson();
  const QUIZ = lesson.quiz, PAGES = lesson.pages;
  const phone = usePhone();
  const done = at >= QUIZ.length;
  const q = QUIZ[Math.min(at, QUIZ.length - 1)]!;
  const answer = answers[at];
  const score = answers.filter((a, i) => a === QUIZ[i]!.answer).length;
  const [x, y, w, h] = q.view ?? [0, 0, ...q.size];
  return (
    <Screen page={page} caption={done ? undefined : q.note} stage={
      <div className="quiz-picture">
        <svg viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="Picture for the question">
          <image href={q.image} width={q.size[0]} height={q.size[1]} />
          {!done && q.mark && (
            <g fill="none">
              <circle cx={q.mark[0]} cy={q.mark[1]} r={w / 11} stroke="#000" strokeWidth={w / 55} />
              <circle cx={q.mark[0]} cy={q.mark[1]} r={w / 11} stroke="#ffd400" strokeWidth={w / 100} />
            </g>
          )}
        </svg>
      </div>
    } parts={[{ name: 'Question', body: done ? (
        <>
          <h2 className="score" role="status">You got {score} of {QUIZ.length}</h2>
          <ol className="review">
            {QUIZ.map((item, i) => {
              const right = answers[i] === item.answer;
              return (
                <li key={item.q} data-mark={right ? 'right' : 'wrong'}>
                  <b>{right ? '✓ Right' : '✗ Wrong'}: {item.q}</b>
                  <span>{item.why}</span>
                  {!right && <a href={`#${item.page}`}>Revise: {PAGES.find((p) => p.id === item.page)!.label}</a>}
                </li>
              );
            })}
          </ol>
          <button type="button" className="primary" onClick={() => { setAt(0); setAnswers([]); }}>Try again</button>
          {phone && lesson.differences?.length ? <a className="next" href="#differences">Next: Differences →</a> : null}
          <a className="sources" href="/credits.html" target="_blank" rel="noreferrer">Sources</a>
        </>
      ) : (
        <>
          <p className="small">Question {at + 1} of {QUIZ.length}</p>
          <h2>{q.q}</h2>
          <div className="options" data-answered={answer !== undefined}>
            {q.options.map((o, i) => (
              <button key={o} type="button" disabled={answer !== undefined} data-mark={answer === undefined ? '' : i === q.answer ? 'right' : i === answer ? 'wrong' : ''}
                onClick={() => setAnswers([...answers.slice(0, at), i])}>{answer !== undefined && i === q.answer ? '✓ ' : answer === i ? '✗ ' : ''}{o}</button>
            ))}
          </div>
          {answer !== undefined && (
            <>
              <div className="note" role="status"><strong>{answer === q.answer ? 'Correct' : 'Not quite'}</strong><p>{q.why}</p></div>
              <button type="button" className="primary" onClick={() => setAt(at + 1)}>{at + 1 === QUIZ.length ? 'See my score' : 'Next question'}</button>
            </>
          )}
        </>
      ) }]} />
  );
}
