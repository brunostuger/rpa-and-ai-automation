# GitHub checks

`checks.yml` tells GitHub to run the tests on its own computers every time code is pushed: the practice site's rules and data, and the checker that grades the robots.

The two tools it borrows (to download the code and to install Node) are named by their exact commit, so neither can change without a change in this file.

The green "Checks" badge at the top of the main README shows the result of the latest run. Every run is listed in the Actions tab.
