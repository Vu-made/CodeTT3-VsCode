import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

let runnerTerminal: vscode.Terminal | undefined;

/* =========================
   CONFIG
========================= */
function loadConfig(workspacePath: string) {
    const configPath = path.join(
        workspacePath,
        '.codett3',
        'config.json'
    );

    if (!fs.existsSync(configPath)) {
        throw new Error(
            'Missing .codett3/config.json'
        );
    }

    try {
        return JSON.parse(
            fs.readFileSync(
                configPath,
                'utf8'
            )
        );
    } catch {
        throw new Error(
            'Invalid config.json'
        );
    }
}

/* =========================
   PLATFORM
========================= */
function isWindows() {
    return process.platform === 'win32';
}

function clearCommand() {
    return isWindows()
        ? 'cls'
        : 'clear';
}

/* =========================
   PATH HELPERS
========================= */
function normalizeShellPath(
    p: string
) {
    return p.replace(
        /\\/g,
        '/'
    );
}

function quotePath(
    p: string
) {
    return `"${normalizeShellPath(
        p
    )}"`;
}

/* =========================
   COMMAND TEMPLATE
========================= */
function resolve(
    cmd: string,
    filePath: string
) {
    const fileRel =
        vscode.workspace.asRelativePath(
            filePath
        );

    const dirRel =
        path.dirname(fileRel);

    const base =
        path.basename(filePath);

    const noExt = base.replace(
        /\.codett3\.cpp$/,
        ''
    );

    return cmd
        .replace(
            /\$\{file\}/g,
            normalizeShellPath(
                fileRel
            )
        )
        .replace(
            /\$\{fileDirname\}/g,
            normalizeShellPath(
                dirRel
            )
        )
        .replace(
            /\$\{fileBasenameNoExtension\}/g,
            noExt
        );
}

/* =========================
   TERMINAL
========================= */
function getTerminal() {
    if (
        !runnerTerminal ||
        runnerTerminal.exitStatus !==
            undefined
    ) {
        runnerTerminal =
            vscode.window.createTerminal({
                name: 'CodeTT3 Runner'
            });
    }

    return runnerTerminal;
}

/* =========================
   FILE
========================= */
function ensureFile(
    filePath: string
) {
    fs.mkdirSync(
        path.dirname(filePath),
        {
            recursive: true
        }
    );

    if (
        !fs.existsSync(filePath)
    ) {
        fs.writeFileSync(
            filePath,
            ''
        );
    }
}

/* =========================
   MAIN
========================= */
export function registerRunCodeWithFile(
    context: vscode.ExtensionContext
) {
    const disposable =
        vscode.commands.registerCommand(
            'codett3.runCodeWithFile',
            async () => {
                try {
                    const ws =
                        vscode.workspace
                            .workspaceFolders?.[0];

                    if (!ws) {
                        vscode.window.showErrorMessage(
                            'Open workspace first'
                        );
                        return;
                    }

                    const editor =
                        vscode.window
                            .activeTextEditor;

                    if (!editor) {
                        vscode.window.showErrorMessage(
                            'No active editor'
                        );
                        return;
                    }

                    await editor.document.save();

                    const filePath =
                        editor.document.fileName;

                    const config =
                        loadConfig(
                            ws.uri.fsPath
                        );

                    if (!config.cmd) {
                        vscode.window.showErrorMessage(
                            'Missing cmd in config.json'
                        );
                        return;
                    }

                    const fileName =
                        path.basename(
                            filePath
                        );

                    const noExt =
                        fileName.replace(
                            /\.codett3\.cpp$/,
                            ''
                        );

                    const matched =
                        config.problems?.find(
                            (el: any) =>
                                el.file ===
                                fileName
                        );

                    const testcase =
                        matched?.name ||
                        'default';

                    const workDir =
                        path.join(
                            ws.uri.fsPath,
                            'bin',
                            noExt
                        );

                    const inputFile =
                        path.join(
                            workDir,
                            `${testcase}.inp`
                        );

                    const outputFile =
                        path.join(
                            workDir,
                            `${testcase}.out`
                        );

                    ensureFile(
                        inputFile
                    );
                    ensureFile(
                        outputFile
                    );

                    let cmd =
                        resolve(
                            config.cmd,
                            filePath
                        );

                    cmd += ` < ${quotePath(
                        inputFile
                    )} > ${quotePath(
                        outputFile
                    )}`;

                    const terminal =
                        getTerminal();

                    terminal.show(true);

                    terminal.sendText(
                        `${clearCommand()} && ${cmd}`,
                        true
                    );
                } catch (
                    err: any
                ) {
                    vscode.window.showErrorMessage(
                        err.message ||
                            'Run failed'
                    );
                }
            }
        );

    context.subscriptions.push(
        disposable
    );
}