/* Where `astro build` writes: the paths Cloudflare's Build Output format fixes. */
export const BUILD_DIR = '.cloudflare/output';
export const WORKER_DIR = `${BUILD_DIR}/v1/workers/default`;

/** The served files. */
export const CLIENT_DIR = `${WORKER_DIR}/assets`;
/** The Worker's modules. */
export const SERVER_DIR = `${WORKER_DIR}/bundle`;
