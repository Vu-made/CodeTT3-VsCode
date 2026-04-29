import * as vscode from "vscode";

type Problem = {
	name: string;
	file: string;
};

type Config = {
	title: string;
	problems: Problem[];
	cmd: string;
};

export default function registerInitProject(context: vscode.ExtensionContext) {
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

			const countInput = await vscode.window.showInputBox({
				prompt: "How many problems?"
			});

			const count = Number(countInput);

			if (!countInput || isNaN(count) || count <= 0) {
				vscode.window.showErrorMessage("Invalid number");
				return;
			}

			const root = workspaceFolder.uri;
			const codett3Folder = vscode.Uri.joinPath(root, ".codett3");

			await vscode.workspace.fs.createDirectory(codett3Folder);

			const configFile = vscode.Uri.joinPath(codett3Folder, "config.json");

			const config: Config = {
				title: projectName,
				problems: [],
				cmd : "g++ ${file} -o ${fileDirname}/bin/${fileBasenameNoExtension}/main && ${fileDirname}/bin/${fileBasenameNoExtension}/main"

			};

			for (let i = 1; i <= count; i++) {
				const fileName = `BAI${i}.codett3.cpp`;
				const fileUri = vscode.Uri.joinPath(root, fileName);

				const content =
					`#include <bits/stdc++.h>\nusing namespace std;\n\nint main(){\n    return 0;\n}\n`;

				await vscode.workspace.fs.writeFile(
					fileUri,
					Buffer.from(content)
				);

				config.problems.push({
					name: `BAI${i}`,
					file: fileName
				});
			}

			await vscode.workspace.fs.writeFile(
				configFile,
				Buffer.from(JSON.stringify(config, null, 2))
			);

			vscode.window.showInformationMessage(
				`Created ${count} problems`
			);
		}
	);

	context.subscriptions.push(disposable);
}