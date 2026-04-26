import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

let runnerTerminal: vscode.Terminal | undefined;

function loadConfig(workspacePath: string) {
    const configPath = path.join(workspacePath, '.codett3', 'config.json');

    if (!fs.existsSync(configPath)) {
        throw new Error("Missing .codett3/config.json");
    }

    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
}

function resolve(cmd: string, filePath: string, workspacePath: string) {
    const fileRel = vscode.workspace.asRelativePath(filePath);
    const dirRel = path.dirname(fileRel);
    const base = path.basename(filePath);
    const noExt = base.replace(/\.[^/.]+$/, '');

    return cmd
        .replace(/\$\{file\}/g, fileRel)
        .replace(/\$\{fileDirname\}/g, dirRel)
        .replace(/\$\{fileBasenameNoExtension\}/g, noExt);
}

export function registerRunCode(context: vscode.ExtensionContext) {

    const disposable = vscode.commands.registerCommand('codett3.runCode', async () => {

        const ws = vscode.workspace.workspaceFolders?.[0];
        if (!ws) {
            vscode.window.showErrorMessage("Open workspace first");
            return;
        }

        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage("No active editor");
            return;
        }

        const filePath = editor.document.fileName;

        let config;
        try {
            config = loadConfig(ws.uri.fsPath);
        } catch (e: any) {
            vscode.window.showErrorMessage(e.message);
            return;
        }

        const cmd = resolve(config.cmd, filePath, ws.uri.fsPath);

        if (!runnerTerminal || runnerTerminal.exitStatus !== undefined) {
            runnerTerminal = vscode.window.createTerminal("CodeTT3 Runner");
        }

        runnerTerminal.show(true);

        runnerTerminal.sendText("clear");

        runnerTerminal.sendText(cmd, true);
    });

    context.subscriptions.push(disposable);
}