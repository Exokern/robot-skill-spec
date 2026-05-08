# Security Policy

This project defines a metadata format and reference validator. It does not execute robot code, install dependencies, launch ROS, build Dockerfiles, run policies, or control hardware.

## Reporting A Vulnerability

Do not report security vulnerabilities through public issues.

Until a dedicated project security inbox is configured, send reports to:

```text
security@example.com
```

Please include:

- affected file or component
- impact
- reproduction steps
- whether the issue affects the schema, validator, examples, or documentation

## Responsible Disclosure

Please give maintainers a reasonable opportunity to investigate and fix confirmed vulnerabilities before public disclosure.

## Scope

In scope:

- validator parsing bugs that could lead to code execution or unsafe file access
- schema or documentation errors that could encourage unsafe robot execution claims
- examples that falsely imply safety certification or hardware compatibility

Out of scope:

- vulnerabilities in third-party robot repositories described by example manifests
- vulnerabilities in a hosted registry platform
- reports about executing robot code, because this project does not execute robot code
