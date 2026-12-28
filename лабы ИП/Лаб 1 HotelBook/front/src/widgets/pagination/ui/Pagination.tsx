import { Pagination as BSPagination } from "react-bootstrap";

interface PaginationProps {
    page: number;
    total: number;
    onChange: (index: number) => void;
}

export const Pagination = ({ page, total, onChange }: PaginationProps) => {
    if (total < 2) {
        return null;
    }

    const items = Array.from({ length: total }, (_, i) => {
        const index = i + 1;
        const isActive = index === page;
        return (
            <BSPagination.Item key={index} active={isActive} onClick={() => onChange(index)}>
                {index}
            </BSPagination.Item>
        );
    });

    return <BSPagination className="justify-content-center">{items}</BSPagination>;
};
