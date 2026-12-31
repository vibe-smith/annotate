# Annotate website

The website for Annotate by Vibesmith LLC, ready for GitHub Pages.

## What's here

- `index.html`: the home page
- `download.html`: the page people land on after clicking Download (it starts the download)
- `app/`: the browser version of Annotate, so "Use it in your browser" works
- `config.js`: your settings (GitHub repository, PayPal link, version)
- `assets/`: styles, script, screenshot and icons

## Putting it online (about 10 minutes)

1. **Edit `config.js`.** Put in your GitHub username and repository name, and your PayPal link.
2. **Create the repository.** On GitHub, click **New repository**, name it `annotate`, make it **Public**, and create it.
3. **Upload the website.** On the repository page, click **Add file › Upload files**, drag in everything from this folder (including the `app` and `assets` folders), and click **Commit changes**.
4. **Turn on GitHub Pages.** In the repository, go to **Settings › Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the **main** branch and the **/ (root)** folder, and click **Save**. After a minute or two the page shows your site's address, like `https://yourname.github.io/annotate/`.
5. **Publish the downloads.** In the repository, go to **Actions › Build Annotate**, click **Run workflow**, and run it on **main**. In about 15 minutes the newest version (v0.11.3) is under **Releases**, with the Windows, Mac and Linux files.

That's it. The Download buttons always get their files from the newest Release, so for a new version you only need to run that again.

## Keeping the code and the website together

If you also want Annotate's source code in this repository, upload the contents of `Annotate-source` into a folder named `source`. The website ignores it, and people can still browse it on GitHub.

## License

Copyright (C) 2026 Vibesmith LLC. Annotate is free software under the GNU General Public License, version 3 or later.
