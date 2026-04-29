import * as fs from 'fs';
import * as path from 'path';

export function InitProblemInProject(
    workspacePath: string,
    fileRelPath: string
) {
    const fileName = path.basename(fileRelPath);
    const folderName = fileName.replace(/\.codett3\.cpp$/, '');

    const problemDir = path.join(
        workspacePath,
        'bin',
        folderName
    );

    fs.mkdirSync(problemDir, { recursive: true });
}