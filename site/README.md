# Annotate website

The website for Annotate by Billy Kilbey, ready for GitHub Pages.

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
5. **Add the Windows app as a Release.** In the repository, click **Releases › Create a new release**. Set the tag to `v0.11.1` and the title to `Annotate v0.11.1`. Attach two files, renamed to match `config.js`:
   - the installer, renamed to **`Annotate-Setup.exe`**
   - the portable zip, renamed to **`Annotate-Windows.zip`**

   Then click **Publish release**.

That's it. The Download button always fetches the installer from your newest Release, so for a new version you only need to publish a new Release with the same two file names, and update `version` in `config.js`.

## Keeping the code and the website together

If you also want Annotate's source code in this repository, upload the contents of `Annotate-source` into a folder named `source`. The website ignores it, and people can still browse it on GitHub.

## License

Copyright (C) 2026 Billy Kilbey. Annotate is free software under the GNU General Public License, version 3 or later.
