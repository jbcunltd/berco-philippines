#!/bin/sh
# Fails on any failed test AND on any skipped or todo test: a gate that can skip must say so.
set -e
out=$(node --test --test-reporter=tap tests/*.test.mjs 2>&1) || { echo "$out"; exit 1; }
echo "$out" | grep -E '^# (tests|pass|fail|skipped|skip|todo)'
echo "$out" | grep -qE '^# fail 0$'
echo "$out" | grep -qE '^# (skipped|skip) 0$'
echo "$out" | grep -qE '^# todo 0$'
