#! /usr/bin/env bun

import { Command } from "commander";

import { postsCli } from "~/scripts/posts";
import { usersCli } from "~/scripts/users";
import { weightsCli } from "~/scripts/weights";

const cli = new Command();

cli.addCommand(postsCli);
cli.addCommand(weightsCli);
cli.addCommand(usersCli);

cli.parse();
