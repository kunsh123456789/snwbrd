/** The player's own private place in the artifact's database, or null where the page is not run as one (or nobody is signed in). */
export async function account() {
  const claude = window.claude; if (!claude?.use) return null;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = await user?.id();
  if (!db || !id) return null;
  const doc = db.doc(`data/users/${id}/save`);
  return {
    async read() { const s = await doc.get(); if (s.metadata?.fromCache) throw new Error('not the latest'); return s.exists ? s.data() : null; },
    write: (all) => doc.set(all),
    /** Her fastest rides, each in a place of its own (run/Ghosts.js). */
    ghosts: {
      async read(run) { const s = await db.doc(`data/users/${id}/ghost-${run}`).get(); if (s.metadata?.fromCache) throw new Error('not the latest'); return s.exists ? s.data() : null; },
      write: (run, d) => db.doc(`data/users/${id}/ghost-${run}`).set(d),
    },
  };
}
