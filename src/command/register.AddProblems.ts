import * as vscode from "vscode";
import {
	getConfigPath,
	readConfig,
	writeConfig
} from "../core/config";

export function registerAddProblems(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand(
		"codett3.addProblem",
		async () => {
			const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
			if (!workspaceFolder) {
				vscode.window.showErrorMessage("Open workspace first");
				return;
			}

			const configPath = getConfigPath(workspaceFolder.uri);
			const config = await readConfig(configPath);

			if (!config) {
				vscode.window.showErrorMessage("Missing .codett3/config.json");
				return;
			}

			// 👉 chỉ nhập NAME
			const name = await vscode.window.showInputBox({
				prompt: "Problem name"
			});

			if (!name) {return;}

			// 👉 tìm số BAI lớn nhất hiện tại
			let maxIndex = 0;

			for (const p of config.problems) {
				const match = p.file.match(/BAI(\d+)/);
				if (match) {
					maxIndex = Math.max(maxIndex, Number(match[1]));
				}
			}

			const nextIndex = maxIndex + 1;
			const fileName = `BAI${nextIndex}.codett3.cpp`;

			const root = workspaceFolder.uri;
			const fileUri = vscode.Uri.joinPath(root, fileName);

			const content =
`#include <bits/stdc++.h>
using namespace std;

int main() {
	return 0;
}
`;

			await vscode.workspace.fs.writeFile(
				fileUri,
				Buffer.from(content)
			);

			config.problems.push({
				name,
				file: fileName
			});

			await writeConfig(configPath, config);

			vscode.window.showInformationMessage(
				`Created ${fileName}`
			);
		}
	);

	context.subscriptions.push(disposable);
}