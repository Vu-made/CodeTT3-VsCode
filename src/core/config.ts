import * as vscode from "vscode";

export type Problem = {
	name: string;
	file: string;
};

export type Config = {
	title: string;
	problems: Problem[];
	cmd: string;
};

export function getConfigPath(root: vscode.Uri) {
	return vscode.Uri.joinPath(root, ".codett3", "config.json");
}

export async function readConfig(path: vscode.Uri): Promise<Config | null> {
	try {
		const data = await vscode.workspace.fs.readFile(path);
		return JSON.parse(Buffer.from(data).toString()) as Config;
	} catch {
		return null;
	}
}

export async function writeConfig(path: vscode.Uri, config: Config) {
	await vscode.workspace.fs.writeFile(
		path,
		Buffer.from(JSON.stringify(config, null, 2))
	);
}