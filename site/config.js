/*
  Annotate website settings: the only file you need to edit.
  Replace the three values below, save, and upload this file again.
*/
window.ANNOTATE_SITE = {
  // Your GitHub username and repository name, e.g. "billykilbey/annotate"
  github: "vibe-smith/annotate",

  // Your PayPal donation link. Either of these works:
  //   a PayPal.me link:      "https://paypal.me/YourName"
  //   a PayPal Donate link:  "https://www.paypal.com/donate/?hosted_button_id=ABC123"
  paypal: "https://www.paypal.com/donate/?business=SHDLFFUBRZNAQ&no_recurring=0&item_name=Thank+you+for+donating+to+vibe-smith.&currency_code=USD",

  // The version you're offering, and the exact file names on your GitHub Release
  version: "0.11.2",
  downloads: {
    windows: { name: "Windows", file: "Annotate-Setup.exe", size: "about 84 MB" },
    mac: { name: "Mac", file: "Annotate-Mac.dmg", size: "about 190 MB" },
    linux: { name: "Linux", file: "Annotate-Linux.AppImage", size: "about 109 MB" }
  },
  // the Windows app as a folder, for running without installing
  windowsZip: "Annotate-Windows.zip"
};
