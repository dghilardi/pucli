# pucli

<img src="assets/logo.png" width="128" height="128" alt="pucli mascot">

`pucli` is a small Apache Pulsar CLI for local testing, smoke checks, and event-driven scripts. Publish messages to a topic or subscribe and pipe each payload to a shell command.

[![Tests](https://github.com/dghilardi/pucli/actions/workflows/tests.yml/badge.svg?branch=main&event=push)](https://github.com/dghilardi/pucli/actions/workflows/tests.yml)
[![Crates.io version](https://img.shields.io/crates/v/pucli.svg)](https://crates.io/crates/pucli)

[Website and command reference](https://dghilardi.github.io/pucli/)

## Terminal demo

`pucli pub` publishes order events on the left. On the right, `pucli sub` receives them from the same Pulsar topic and pipes each payload to `jq`.

![Split terminal showing pucli publishing two order events and a subscriber printing them with jq](assets/terminal-demo.gif)

Open the [full-size GIF](assets/terminal-demo.gif) or replay the [Asciinema recording](assets/terminal-demo.cast) with `asciinema play assets/terminal-demo.cast`.

## Install

```bash
cargo install pucli
```

## Try it locally

Start a standalone Pulsar broker and wait for its logs to say `messaging service is ready`.

```bash
docker run --rm --name pucli-demo -p 127.0.0.1:6650:6650 \
  apachepulsar/pulsar:3.3.2 bin/pulsar standalone \
  --advertised-address 127.0.0.1 --no-functions-worker
```

In another terminal, start the subscriber with `jq` installed.

```bash
pucli sub -t orders -s demo -- jq -c .
```

Publish from a third terminal.

```bash
pucli pub -t orders -m '{"id": 101, "status": "created"}'
pucli pub -t orders -m '{"id": 101, "status": "paid"}'
```

## Connection options (global)

Place these options before `pub` or `sub`.

- `-a, --address <ADDRESS>`: Pulsar broker URL (default: `pulsar://127.0.0.1:6650`)
- `-t, --token <TOKEN>`: authentication token

Example:

```bash
pucli --address pulsar://pulsar.example.com:6650 --token "$PULSAR_TOKEN" pub -t test -m 'hello'
```

## Publish command

- `-t, --topic <TOPIC>`: destination topic (required)
- `-m, --message <MESSAGE>`: single message payload
- `-b, --bundle-file <FILE>`: file with one message per line
- `-r, --repeat <N>`: repeat the message set `N` times
- `-c, --connections <N>`: maximum number of parallel producers
- `--delay-ms <MS>`: apply a fixed delivery delay (milliseconds) to each message
- `--delay-step-ms <MS>`: increase the delay by this many milliseconds for each successive message sent by a producer
- `-n, --name <NAME>`: producer name prefix
- `--meta <KEY=VALUE>`: producer metadata (repeatable)

Provide `--bundle-file` or `--message` to send messages. If you provide both, the file takes precedence.

Examples:

```bash
# publish messages from a file
pucli pub -t persistent://public/default/orders -b ./messages.txt

# publish one message 100 times over 4 parallel producers
pucli pub -t test -m '{"event":"ping"}' -r 100 -c 4

# add producer metadata
pucli pub -t test -m 'hello' --meta env=dev --meta source=cli

# publish 300 delayed messages (5s base delay + 100ms incremental step)
pucli pub -t test -m '{"event":"delayed"}' -r 300 --delay-ms 5000 --delay-step-ms 100
```

## Subscribe command

- `-t, --topic <TOPIC>`: source topic (required)
- `-s, --subscription <SUBSCRIPTION>`: subscription name (required)
- `-m, --mode <MODE>`: `exclusive|shared|failover|key-shared` (default: `exclusive`)
- `-o, --once`: reuse one callback process for all messages (default: one process per message)
- `-n, --new-line`: append newline (`\n`) to each payload before writing to callback stdin
- `--ephemeral`: create a non-durable subscription that disappears when the consumer disconnects
- `--unsubscribe-on-exit`: explicitly unsubscribe on graceful shutdown (`Ctrl-C`)
- `--meta <KEY=VALUE>`: consumer metadata (repeatable)
- `<command>...`: required callback command and arguments. Use `--` to separate them from `pucli` options.

Examples:

```bash
# keep a single process alive and feed all messages to it
pucli sub -t test -s parser -o -n -- python3 parser.py

# shared subscription mode
pucli sub -t test -s workers -m shared -- cat
```

### Message acknowledgments

By default, `pucli` acknowledges a message after writing its payload and waiting for the callback to exit, regardless of its exit code. With `--once`, it acknowledges each message after writing and flushing it to the shared process. An error in these operations triggers a negative acknowledgment.
