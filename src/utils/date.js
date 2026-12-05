// Date => YYYY-MM

export function monthRange(month) {
    const [y, m] = month.split('-').map(Number);
    return {
        start: new Date(Date.UTC(y, m-1 ,1)),
        end: new Date(Date.UTC(y, m, 1))
    }
}

export const currentMonth = () => new Date().toISOString().slice(0, 7)