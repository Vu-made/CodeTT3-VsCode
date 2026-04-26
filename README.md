# CodeTT3

An IDE-like VSCode extension for competitive programming.

## Features

- Run C++ code instantly
- Custom config via `.codett3/config.json`
- Lightweight competitive programming workflow

## Usage

1. Open a workspace
2. Create `.codett3/config.json`
3. Press `Ctrl + Shift + P` → CodeTT3: Run

## Example config

```json
{
  "cmd": "g++ ${file} -o ${fileBasenameNoExtension} && ./${fileBasenameNoExtension}"
}