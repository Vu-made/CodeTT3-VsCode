import * as vscode from "vscode";
import { Config, writeConfig } from "../core/config";

export function registerInitProject(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand(
		"codett3.initProject",
		async () => {
			const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
			if (!workspaceFolder) {
				vscode.window.showErrorMessage("Open workspace first");
				return;
			}

			const projectName = await vscode.window.showInputBox({
				prompt: "Project name"
			});

			if (!projectName) {return;}

			const root = workspaceFolder.uri;
			const codett3Folder = vscode.Uri.joinPath(root, ".codett3");

			await vscode.workspace.fs.createDirectory(codett3Folder);

			const configPath = vscode.Uri.joinPath(codett3Folder, "config.json");

			const config: Config = {
				title: projectName,
				problems: [],
				cmd:
					"g++ ${file} -o ${fileDirname}/bin/${fileBasenameNoExtension}/main && ${fileDirname}/bin/${fileBasenameNoExtension}/main"
			};

			await writeConfig(configPath, config);

			vscode.window.showInformationMessage("Project initialized");
		}
	);

	context.subscriptions.push(disposable);
}