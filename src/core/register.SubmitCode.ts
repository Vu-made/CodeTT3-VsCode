import * as vscode from "vscode";


export function registerSubmit(context: any) {
    let disposable = vscode.commands.registerCommand("codett3.submit", async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage("No active editor found.");
            return;
        }

        const document = editor.document;
        const fileName = document.fileName;

        // Simulate submission logic here
        vscode.window.showInformationMessage(`Submitted: ${fileName}`);
    });

    context.subscriptions.push(disposable);
}