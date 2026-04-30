import * as vscode from "vscode";

export function registerLinkProblem(context: any) {
    let disposable = vscode.commands.registerCommand("codett3.linkProblem", async () => {
        const problemID = await vscode.window.showInputBox({
            prompt: "Enter the ProblemID of the problem to link",
            placeHolder: "To Sum"
        });

        if (problemID) {
            vscode.window.showInformationMessage(`Linked problem: ${problemID}`);
        } else {
            vscode.window.showWarningMessage("No URL entered. Problem linking cancelled.");
        }
    });

    context.subscriptions.push(disposable);
}