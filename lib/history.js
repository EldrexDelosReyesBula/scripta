function localDayKey(value) {
  const date = new Date(value);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function groupRevisionsByDay(revisions) {
  const groups = new Map();

  for (const revision of revisions) {
    const key = localDayKey(revision.createdAt);
    let group = groups.get(key);
    if (!group) {
      group = { key, createdAt: revision.createdAt, revisions: [] };
      groups.set(key, group);
    }
    group.revisions.push(revision);
  }

  return [...groups.values()];
}
