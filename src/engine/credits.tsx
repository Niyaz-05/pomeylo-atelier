/** A plain page naming who made the pictures and models. Their licences require this. */
import { createRoot } from 'react-dom/client';
import { content } from '@content';

createRoot(document.getElementById('root')!).render(
  <main>
    <h1>{content.name}: sources</h1>
    <ul>
      {content.credits.map((c) => (
        <li key={c.id}><a href={c.url} target="_blank" rel="noreferrer">{c.what}</a><br />{c.by} · {c.licence}</li>
      ))}
    </ul>
    <p><a href="/">Back to the lesson</a></p>
  </main>,
);
