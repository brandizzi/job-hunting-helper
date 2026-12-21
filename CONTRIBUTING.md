# Contributing

## Git workflow

Work on a branch, and bring it into `main` with **rebase**. Do not create merge
commits, so that the history of `main` stays linear.

1. Update your local `main`:

   ```
   git switch main
   git pull --rebase
   ```

2. Rebase your branch onto it, and resolve any conflicts there:

   ```
   git switch my-branch
   git rebase main
   ```

3. Move `main` forward to your branch:

   ```
   git switch main
   git rebase my-branch
   ```

For pull requests on GitHub, use **Rebase and merge**.

## License

This project is licensed under the [GNU Affero General Public License,
version 3 or later](LICENSE). By contributing, you agree that your contributions are released
under the same license.

Add only dependencies whose licenses are compatible with AGPL 3, such as
MIT, BSD, ISC and Apache 2.0. Every `package.json` declares
`"license": "AGPL-3.0-or-later"`.
