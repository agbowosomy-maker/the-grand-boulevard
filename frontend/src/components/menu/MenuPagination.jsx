function MenuPagination({
    count,
    currentPage,
    pageSize,
    onPageChange,
}) {
    const totalPages = Math.ceil(count / pageSize);

    if (totalPages <= 1) {
        return null;
    }

    return (
        <div className="menu-pagination">

            <button
                disabled={currentPage <= 1}
                onClick={() => onPageChange(currentPage - 1)}
            >
                Previous
            </button>

            <span>
                Page {currentPage} of {totalPages}
            </span>

            <button
                disabled={currentPage >= totalPages}
                onClick={() => onPageChange(currentPage + 1)}
            >
                Next
            </button>

        </div>
    );
}

export default MenuPagination;