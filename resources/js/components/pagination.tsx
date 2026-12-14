import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export function Pagination({ links }: { links: PaginationLink[] }) {
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-1.5"
        >
            {links.map((link, index) => {
                const label = link.label
                    .replace(/&laquo;/g, '«')
                    .replace(/&raquo;/g, '»');

                if (!link.url) {
                    return (
                        <Button
                            key={`${label}-${index}`}
                            variant="outline"
                            size="sm"
                            disabled
                            className="h-8 px-3 text-xs"
                        >
                            {label}
                        </Button>
                    );
                }

                return (
                    <Button
                        key={`${label}-${index}`}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        className="h-8 px-3 text-xs"
                        asChild
                    >
                        <Link href={link.url} preserveScroll>
                            {label}
                        </Link>
                    </Button>
                );
            })}
        </nav>
    );
}
