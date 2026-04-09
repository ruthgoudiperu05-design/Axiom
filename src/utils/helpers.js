export const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy text: ', err);
        return false;
    }
};

export const formatDate = (dateString) => {
    if (!dateString) return 'Pending...';
    
    let date;
    // Handle numeric strings (timestamps)
    if (!isNaN(dateString) && typeof dateString === 'string') {
        date = new Date(Number(dateString));
    } else {
        date = new Date(dateString);
    }

    // Safety check for invalid dates
    if (isNaN(date.getTime())) {
        return 'Recently Issued';
    }

    try {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }).format(date);
    } catch (e) {
        return 'Recently Issued';
    }
};
