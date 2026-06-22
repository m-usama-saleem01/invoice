export const getStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
        return {};
    }
};

export const hasPermission = (permissionName) => {
    const user = getStoredUser();

    return user.permissions?.includes(permissionName);
};