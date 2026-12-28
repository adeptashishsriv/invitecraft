import { PageHeader } from '@/components/common/PageHeader';
import { CategoryCard } from '@/components/templates/CategoryCard';
import { SeasonBanner } from '@/components/templates/SeasonBanner';
import { useSeason } from '@/hooks/useSeason';
import { categories } from '@/services/templateService';

const GROUPS = [
  { id: 'celebrations', title: 'Family celebrations' },
  { id: 'indian', title: 'Indian celebrations' },
  { id: 'occasions', title: 'More occasions' },
] as const;

export const CategoriesPage = () => {
  const season = useSeason();
  return (
    <>
      <PageHeader title="What are you celebrating?">Pick an occasion to see the designs made for it.</PageHeader>
      <div className="wrap">
        {season && <SeasonBanner season={season} />}
        {GROUPS.map((g) => (
          <section key={g.id} className="pt-10 pb-4">
            <h2 className="mb-6 text-xl font-semibold">{g.title}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categories.filter((c) => c.group === g.id).map((c) => <CategoryCard key={c.id} category={c} />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
};
