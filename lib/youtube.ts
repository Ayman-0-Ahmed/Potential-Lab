export function youtubeId(url: string): string | null {
    try {
        const u = new URL(url);
        if (u.hostname === 'youtu.be') return u.pathname.slice(1) || null;
        return u.searchParams.get('v');
    } catch {
        return null;
    }
}
