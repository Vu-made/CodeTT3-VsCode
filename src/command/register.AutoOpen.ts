import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

/* =========================
   CONFIG
========================= */
function getConfigPath(wsPath: string) {
    return path.join(
        wsPath,
        '.codett3',
        'config.json'
    );
}

function loadConfig(wsPath: string) {
    const configPath =
        getConfigPath(wsPath);

    if (!fs.existsSync(configPath)) {
        return null;
    }

    try {
        const raw = fs.readFileSync(
            configPath,
            'utf8'
        );

        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function findProblemByFile(
    config: any,
    filePath: string
) {
    if (!config?.problems) {
        return null;
    }

    const fileName =
        path.basename(filePath);

    return config.problems.find(
        (p: any) =>
            p.file === fileName
    );
}

/* =========================
   FILE
========================= */
function ensureFile(
    filePath: string
) {
    fs.mkdirSync(
        path.dirname(filePath),
        { recursive: true }
    );

    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(
            filePath,
            ''
        );
    }
}

async function askCreateFile(
    filePath: string
) {
    const pick =
        await vscode.window.showInformationMessage(
            `${path.basename(filePath)} chưa tồn tại. Tạo mới?`,
            'Yes',
            'No'
        );

    if (pick === 'Yes') {
        ensureFile(filePath);
        return true;
    }

    return false;
}

/* =========================
   TABS
========================= */
async function closeOtherTabs(
    keepFiles: string[]
) {
    const keep =
        keepFiles.map((x) =>
            path.resolve(x)
        );

    const tabs =
        vscode.window.tabGroups.all.flatMap(
            (g) => g.tabs
        );

    for (const tab of tabs) {
        const input =
            tab.input as any;

        const file =
            input?.uri?.fsPath;

        if (!file) continue;

        const full =
            path.resolve(file);

        if (!keep.includes(full)) {
            await vscode.window.tabGroups.close(
                tab
            );
        }
    }
}

/* =========================
   LAYOUT
========================= */
async function openLayout(
    codeFile: string,
    inputFile: string,
    outputFile: string
) {
    await vscode.commands.executeCommand(
        'workbench.action.closeAllEditors'
    );

    /* LEFT : CODE */
    const codeDoc =
        await vscode.workspace.openTextDocument(
            codeFile
        );

    await vscode.window.showTextDocument(
        codeDoc,
        {
            viewColumn:
                vscode.ViewColumn.One,
            preview: false,
            preserveFocus: false
        }
    );

    /* RIGHT TOP : INPUT */
    const inpDoc =
        await vscode.workspace.openTextDocument(
            inputFile
        );

    await vscode.window.showTextDocument(
        inpDoc,
        {
            viewColumn:
                vscode.ViewColumn.Two,
            preview: false,
            preserveFocus: true
        }
    );

    /* CREATE BELOW GROUP */
    await vscode.commands.executeCommand(
        'workbench.action.newGroupBelow'
    );

    /* RIGHT BOTTOM : OUTPUT */
    const outDoc =
        await vscode.workspace.openTextDocument(
            outputFile
        );

    await vscode.window.showTextDocument(
        outDoc,
        {
            viewColumn:
                vscode.ViewColumn.Three,
            preview: false,
            preserveFocus: true
        }
    );

    /* focus back code */
    await vscode.window.showTextDocument(
        codeDoc,
        {
            viewColumn:
                vscode.ViewColumn.One,
            preview: false,
            preserveFocus: false
        }
    );
}

/* =========================
   MAIN
========================= */
async function autoOpenProblem(
    filePath: string
) {
    const ws =
        vscode.workspace.workspaceFolders?.[0];

    if (!ws) return;

    const wsPath =
        ws.uri.fsPath;

    const config =
        loadConfig(wsPath);

    if (!config) return;

    const problem =
        findProblemByFile(
            config,
            filePath
        );

    if (
        !problem ||
        !problem.name
    ) {
        return;
    }

    /* folder = tên file cpp */
    const folderName =
        path.basename(filePath).replace(
            /\.codett3\.cpp$/,
            ''
        );

    const workDir =
        path.join(
            wsPath,
            'bin',
            folderName
        );

    /* file = name trong config */
    const inputFile =
        path.join(
            workDir,
            `${problem.name}.inp`
        );

    const outputFile =
        path.join(
            workDir,
            `${problem.name}.out`
        );

    if (!fs.existsSync(inputFile)) {
        const ok =
            await askCreateFile(
                inputFile
            );
        if (!ok) return;
    }

    if (!fs.existsSync(outputFile)) {
        const ok =
            await askCreateFile(
                outputFile
            );
        if (!ok) return;
    }

    await closeOtherTabs([
        filePath,
        inputFile,
        outputFile
    ]);

    await openLayout(
        filePath,
        inputFile,
        outputFile
    );
}

/* =========================
   REGISTER
========================= */
export function registerAutoOpen(
    context: vscode.ExtensionContext
) {
    let locking = false;
    let lastFile = '';

    const disposable =
        vscode.window.onDidChangeActiveTextEditor(
            async (editor) => {
                if (!editor) return;
                if (locking) return;

                const filePath =
                    editor.document.fileName;

                if (
                    !filePath.endsWith(
                        '.codett3.cpp'
                    )
                ) {
                    return;
                }

                if (
                    path.resolve(filePath) ===
                    path.resolve(lastFile)
                ) {
                    return;
                }

                try {
                    locking = true;
                    lastFile = filePath;

                    await autoOpenProblem(
                        filePath
                    );
                } finally {
                    setTimeout(() => {
                        locking = false;
                    }, 100);
                }
            }
        );

    context.subscriptions.push(
        disposable
    );
}