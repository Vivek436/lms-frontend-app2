import toast from 'react-hot-toast';

export const showSuccess = (message: string) => {
    toast.success(message, {
        duration: 3000,
    });
};

export const showError = (message: string) => {
    toast.error(message, {
        duration: 4000,
    });
};

export const showLoading = (message: string) => {
    return toast.loading(message);
};

export const dismissToast = (toastId: string) => {
    toast.dismiss(toastId);
};

// Common messages
export const toastMessages = {
    success: {
        created: (entity: string) => `${entity} created successfully!`,
        updated: (entity: string) => `${entity} updated successfully!`,
        deleted: (entity: string) => `${entity} deleted successfully!`,
        enrolled: 'Successfully enrolled in course!',
        uploaded: 'File uploaded successfully!',
    },
    error: {
        create: (entity: string) => `Failed to create ${entity}`,
        update: (entity: string) => `Failed to update ${entity}`,
        delete: (entity: string) => `Failed to delete ${entity}`,
        fetch: (entity: string) => `Failed to load ${entity}`,
        upload: 'Failed to upload file',
        generic: 'Something went wrong. Please try again.',
    },
};
