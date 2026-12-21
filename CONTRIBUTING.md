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
