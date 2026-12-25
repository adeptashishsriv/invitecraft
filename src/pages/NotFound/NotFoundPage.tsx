import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export const NotFoundPage = () => (
  <div className="wrap py-28 text-center">
    <h1 className="display text-4xl sm:text-5xl">This invitation got lost in the post</h1>
    <p className="mt-4 text-lg text-ink-soft">The page you were looking for is not here.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild size="lg"><Link to="/templates">Browse templates</Link></Button><Button asChild size="lg" variant="secondary"><Link to="/">Go to the home page</Link></Button></div>
  </div>
);
