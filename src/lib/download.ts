import { resourcesApi } from './api';

/**
 * Opens or downloads a lesson resource.
 * External links open in a new tab; uploaded files are fetched with the login
 * token (the download endpoint requires it) and saved through a temporary link.
 */
export async function openResource(resource: { _id: string; url?: string; title?: string; fileName?: string }) {
    const url = resource.url || '';
    if (/^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
        return;
    }

    const response = await resourcesApi.download(resource._id);
    const blob: Blob = response.data;
    const name = fileNameFromHeader(response.headers?.['content-disposition']) || resource.fileName || resource.title || 'download';

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}

function fileNameFromHeader(header?: string): string | null {
    if (!header) return null;
    const utf = /filename\*=UTF-8''([^;]+)/i.exec(header);
    if (utf) {
        try {
            return decodeURIComponent(utf[1]);
        } catch {
            /* fall through */
        }
    }
    const plain = /filename="?([^";]+)"?/i.exec(header);
    return plain ? plain[1] : null;
}
