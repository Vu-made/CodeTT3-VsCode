import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { InitProblemInProject } from '../utils/runCode';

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
            fs.readFileSync(configPath, 'utf8')
        );
    } catch {
        throw new Error('Invalid config.json');
    }
}

/* =========================
   PLATFORM
========================= */
function isWindows() {
    return process.platform === 'win32';
}

function clearCommand() {
    return isWindows() ? 'cls' : 'clear';
}

function bannerCommand() {
    if (isWindows()) {
        return `echo Typing Input... && echo.`;
    }

    return `printf "\\033[1;33m⌨ Typing Input...\\033[0m\\n\\n"`;
}

/* =========================
   PATH
========================= */
function normalizeShellPath(p: string) {
    return p.replace(/\\/g, '/');
}

/* =========================
   COMMAND TEMPLATE
========================= */
function resolve(
    cmd: string,
    filePath: string,
    workspacePath: string
) {
    const fileRel =
        vscode.workspace.asRelativePath(filePath);

    const dirRel = path.dirname(fileRel);

    const base = path.basename(filePath);

    const noExt = base.replace(
        /\.codett3\.cpp$/,
        ''
    );

    InitProblemInProject(
        workspacePath,
        fileRel
    );

    return cmd
        .replace(
            /\$\{file\}/g,
            normalizeShellPath(fileRel)
        )
        .replace(
            /\$\{fileDirname\}/g,
            normalizeShellPath(dirRel)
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
   MAIN
========================= */
export function registerRunCode(
    context: vscode.ExtensionContext
) {
    const disposable =
        vscode.commands.registerCommand(
            'codett3.runCode',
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
                        editor.document
                            .fileName;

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

                    const cmd = resolve(
                        config.cmd,
                        filePath,
                        ws.uri.fsPath
                    );

                    const terminal =
                        getTerminal();

                    terminal.show(true);

                    terminal.sendText(
                        `${clearCommand()} && ${bannerCommand()} && ${cmd}`,
                        true
                    );
                } catch (err: any) {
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