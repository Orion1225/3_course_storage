import { Pagination as BSPagination } from "react-bootstrap";

interface PaginationProps {
    page: number;
    total: number;
    onChange: (index: number) => void;
}

// Сколько страниц показывать слева и справа от текущей
const SIBLINGS = 2;

export const Pagination = ({ page, total, onChange }: PaginationProps) => {
    if (total < 2) {
        return null;
    }

    // Окно страниц вокруг текущей: при тысячах страниц кнопки для всех не выводим
    const from = Math.max(1, page - SIBLINGS);
    const to = Math.min(total, page + SIBLINGS);
    const items = Array.from({ length: to - from + 1 }, (_, i) => {
        const index = from + i;
        return (
            <BSPagination.Item key={index} active={index === page} onClick={() => onChange(index)}>
                {index}
            </BSPagination.Item>
        );
    });

    return (
        <BSPagination className="justify-content-center">
            <BSPagination.First disabled={page === 1} onClick={() => onChange(1)} />
            <BSPagination.Prev disabled={page === 1} onClick={() => onChange(page - 1)} />
            {from > 1 && <BSPagination.Ellipsis disabled />}
            {items}
            {to < total && <BSPagination.Ellipsis disabled />}
            <BSPagination.Next disabled={page === total} onClick={() => onChange(page + 1)} />
            <BSPagination.Last disabled={page === total} onClick={() => onChange(total)} />
        </BSPagination>
    );
};
