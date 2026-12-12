# Developer Information

| What to Edit   | DOM | ES Context      | Files                         |
| -------------- | --- | --------------- | ----------------------------- |
| html           | Yes | window          | ./templates/                  |
| css            | Yes | window          | ./assets/less/                |
| main global ts | Yes | window          | ./assets/front-ts/*.global.ts |
| lit            | Yes | window/lit-code | ./assets/front-ts/            |
| mocha tests    | Yes | window          | ./assets/tests-ts/            |
| webworker      | No  | webworker       | ./assets/back-ts/             |
| wasm           | No  | ?               | ./wasm.v/                     |
| router         | No  | ?               | ./main.v                      |
| python         | No  | ?               | ./src/lizzard/                |
