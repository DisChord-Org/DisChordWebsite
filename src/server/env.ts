/**
 * A setting of the server. In production it comes from the environment of the process; while
 * developing, Astro reads the `.env` file into `import.meta.env`, so both are looked at.
 */
export function env(name: string): string | undefined {
    const value = process.env[name] ?? (import.meta.env as Record<string, string | undefined>)[name];
    return value && value.trim() ? value.trim() : undefined;
}
