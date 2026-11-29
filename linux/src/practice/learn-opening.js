// These previews reuse complete successful frames from the existing lessons.
const previews = {
  basics: [3, 'Linux is the kernel. <code>uname -r</code> shows the release running on this machine.'],
  commands: [5, 'The prompt identifies your session. <code>whoami</code> confirms that you are <code>alex</code>.'],
  files: [7, 'A project directory keeps related files together. Here <code>find</code> locates the project README.'],
  groups: [1, 'Linux groups let you grant access to several users. <code>id</code> shows the groups associated with an account.'],
  permissions: [1, 'Linux file permissions describe which actions each class can perform. <code>ls -l</code> shows those permissions.'],
};

export function withConceptOpening(step, section, index) {
  if (index !== 0 || !Object.hasOwn(previews, section)) return step;
  const [successBeat, caption] = previews[section];
  const { reveal, beatLabels, ...original } = step;
  const { after, ...preview } = reveal[successBeat - 1];
  const delay = 2800;
  return {
    ...original, openingPreview: { ...preview, caption },
    beatLabels: ['Concept', 'Common mistake', ...beatLabels.slice(1)],
    reveal: [
      { ...original, after: delay, caption: '<strong>Common mistake.</strong> ' + original.caption },
      ...reveal.map(beat => ({ ...beat, after: beat.after + delay })),
    ],
  };
}
