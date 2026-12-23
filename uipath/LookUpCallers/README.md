# LookUpCallers

This is the project that UiPath Studio opens: the robot itself. What it does and how to run it is in [the page one folder up](../README.md).

Studio writes these files, so they aren't made for reading here. The files and folders that start with a dot are Studio's own.

| File or folder | What it is |
| --- | --- |
| `Main.xaml` | The robot: all its steps in order |
| `project.json` | The robot's name, its main file and the UiPath packages it uses |
| `project.uiproj` | A short summary of the project for Studio |
| `entry-points.json` | Tells UiPath which file to start with |
| `.objects/` | The buttons and fields I pointed at. Studio picks the folder names |
| `.settings/` | Studio's settings for the project, like how long to wait for a button (30 seconds) |
| `.project/` and `.tmh/` | Small files Studio makes for itself |

Studio also takes pictures of the screen while you build. Git skips them, because a picture can show other windows by accident.
