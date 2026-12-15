// scripts/generate-exam-data.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// ─── ANTHROPIC EXAMS (6 EXAMS) ────────────────────────────────────────────────

const anthropicExams = [
  {
    certificationId: 'anthropic-prompt-eng',
    title: 'Anthropic Certified Prompt Engineer',
    questions: [
      {
        id: 'ant-pe-001',
        question: 'Which delimiter format does Anthropic officially recommend for structuring prompts and separating context, instructions, and examples for Claude?',
        type: 'single-choice',
        options: [
          'XML tags such as <context>, <instructions>, and <examples>',
          'Markdown triple backticks (```) only',
          'JSON strings embedded in the user prompt',
          'YAML frontmatter blocks'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic recommends using XML tags because Claude was trained extensively to recognize and parse XML-tagged prompt structures reliably without delimiter confusion.',
        topic: 'Prompt Formatting & XML',
        source: 'static'
      },
      {
        id: 'ant-pe-002',
        question: 'What is the primary effect of prefilling Claude\'s response in the Anthropic Messages API?',
        type: 'single-choice',
        options: [
          'Directing Claude to continue generation from a specific prefix (e.g. starting with "{" for JSON)',
          'Caching prompt tokens in GPU memory before generation starts',
          'Setting the maximum completion token limit in the request header',
          'Injecting few-shot demonstrations into the system prompt automatically'
        ],
        correctAnswer: 0,
        explanation: 'Passing text in the initial assistant message turn allows developers to guide Claude\'s response format directly, such as forcing valid JSON output by prefilling "{".',
        topic: 'Response Prefilling',
        source: 'static'
      },
      {
        id: 'ant-pe-003',
        question: 'When designing prompts for complex reasoning, what technique instructs Claude to write out intermediate logic before providing the final answer?',
        type: 'single-choice',
        options: [
          'Chain-of-Thought (CoT) prompting within <thinking> tags',
          'Zero-shot direct answer classification',
          'Setting temperature to 1.0',
          'Using stop_sequences with newlines'
        ],
        correctAnswer: 0,
        explanation: 'Chain-of-Thought prompting directs Claude to break down complex problems step-by-step in <thinking> tags before outputting the final result in <answer> tags.',
        topic: 'Reasoning & Chain-of-Thought',
        source: 'static'
      },
      {
        id: 'ant-pe-004',
        question: 'How does Anthropic Prompt Caching optimize API latency and cost for long prompts?',
        type: 'single-choice',
        options: [
          'It caches prompt prefixes (min 1,024 tokens on Sonnet/Opus, 2,048 on Haiku) to give up to 90% cost reduction and ~80% latency reduction on cached reads',
          'It stores model outputs in an external Redis cache',
          'It quantizes prompt embeddings to 8-bit integers',
          'It compiles prompts into client-side bytecode'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic Prompt Caching allows developers to mark cache breakpoints in system prompts, large documents, or tool schemas, delivering a 90% discount on cached input tokens.',
        topic: 'Prompt Caching',
        source: 'static'
      },
      {
        id: 'ant-pe-005',
        question: 'Where should persistent system persona, rules, and behavioral boundaries be placed in the Anthropic Messages API?',
        type: 'single-choice',
        options: [
          'In the top-level "system" parameter of the request',
          'In the final user message body',
          'In the metadata.user_id parameter',
          'Inside the tool description property'
        ],
        correctAnswer: 0,
        explanation: 'The top-level "system" parameter in the Anthropic Messages API is designed specifically for persona, persistent behavior guidelines, and tone.',
        topic: 'System Prompts',
        source: 'static'
      },
      {
        id: 'ant-pe-006',
        question: 'What is the recommended best practice for formatting few-shot examples for Claude?',
        type: 'single-choice',
        options: [
          'Wrap examples inside <examples> with individual <example> tags containing <input> and <ideal_output>',
          'Provide examples as a single comma-separated value string',
          'Send examples as fake system error messages',
          'Append examples as markdown footnotes at the end'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic best practices recommend wrapping few-shot examples in <examples><example><input>...</input><ideal_output>...</ideal_output></example></examples> tags.',
        topic: 'Few-Shot Demonstrations',
        source: 'static'
      },
      {
        id: 'ant-pe-007',
        question: 'How can you effectively minimize hallucinations when Claude answers questions based on a long source document?',
        type: 'single-choice',
        options: [
          'Instruct Claude to first extract direct quotes into <quotes> tags before answering, and admit if information is not found',
          'Increase temperature to 0.95',
          'Remove all XML tags from the document',
          'Rely exclusively on Claude\'s internal pre-trained memory'
        ],
        correctAnswer: 0,
        explanation: 'Instructing Claude to extract relevant quotes into <quotes> tags before answering grounds the output and prevents hallucination.',
        topic: 'Grounding & Hallucination Mitigation',
        source: 'static'
      },
      {
        id: 'ant-pe-008',
        question: 'What is the extended thinking (thinking budget) capability available in models like Claude 3.7 Sonnet?',
        type: 'single-choice',
        options: [
          'A parameter allowing developers to configure a token budget for Claude to execute internal chain-of-thought reasoning before responding',
          'A client-side retry interval for rate limits',
          'An automatic prompt rewriter run on a server',
          'A fine-tuning algorithm based on user votes'
        ],
        correctAnswer: 0,
        explanation: 'Extended thinking allows developers to specify a thinking token budget in the API request, enabling deep internal reasoning before emitting output.',
        topic: 'Extended Thinking',
        source: 'static'
      },
      {
        id: 'ant-pe-009',
        question: 'Which response property indicates why Claude stopped generating tokens?',
        type: 'single-choice',
        options: [
          'stop_reason ("end_turn", "max_tokens", "tool_use", "stop_sequence")',
          'usage.input_tokens',
          'response.model',
          'response.type'
        ],
        correctAnswer: 0,
        explanation: 'The stop_reason field details why generation ceased, such as natural completion ("end_turn"), token cutoff ("max_tokens"), or a tool request ("tool_use").',
        topic: 'API Diagnostics',
        source: 'static'
      },
      {
        id: 'ant-pe-010',
        question: 'Which temperature setting is best suited for prompt benchmarking and deterministic evaluation?',
        type: 'single-choice',
        options: [
          '0.0',
          '0.7',
          '1.0',
          '2.0'
        ],
        correctAnswer: 0,
        explanation: 'A temperature of 0.0 produces the most deterministic, greedy token selection, making evaluations reliable and reproducible.',
        topic: 'Evaluation & Benchmarking',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'anthropic-claude-api',
    title: 'Anthropic Claude API & Tool Use Developer',
    questions: [
      {
        id: 'ant-api-001',
        question: 'In the Anthropic Messages API, how does Claude signal that it wants to invoke a defined tool?',
        type: 'single-choice',
        options: [
          'The response has stop_reason="tool_use" and contains a content block of type="tool_use" with name and input',
          'Claude returns an HTTP 302 redirect header',
          'Claude writes raw SQL statements in the completion string',
          'The API emits a webhook event to the client endpoint'
        ],
        correctAnswer: 0,
        explanation: 'When Claude decides to call a tool, it outputs a content block with type="tool_use", the tool id, name, and input JSON object, setting stop_reason="tool_use".',
        topic: 'Tool Use & Function Calling',
        source: 'static'
      },
      {
        id: 'ant-api-002',
        question: 'How do you return the result of an executed tool back to Claude in the next turn?',
        type: 'single-choice',
        options: [
          'Add a user message containing a content block of type="tool_result" with matching tool_use_id and content',
          'Send a separate HTTP PUT request to /v1/tools',
          'Modify the original system prompt with the tool output string',
          'Pass the tool output as a query parameter in the next GET request'
        ],
        correctAnswer: 0,
        explanation: 'In the Messages API, tool execution results are sent as a user turn containing content blocks of type="tool_result" matching the respective tool_use_id.',
        topic: 'Tool Execution Flow',
        source: 'static'
      },
      {
        id: 'ant-api-003',
        question: 'Which parameter forces Claude to specifically call a tool or a particular tool name?',
        type: 'single-choice',
        options: [
          'tool_choice: { type: "tool", name: "tool_name" } or { type: "any" }',
          'force_tools: true in headers',
          'require_function: "tool_name"',
          'system_override: "execute_now"'
        ],
        correctAnswer: 0,
        explanation: 'tool_choice allows configuring "auto" (default), "any" (must use a tool), or "tool" with a specific tool name to guarantee tool invocation.',
        topic: 'Tool Choice Configuration',
        source: 'static'
      },
      {
        id: 'ant-api-004',
        question: 'How are images passed to Claude 3.5 / 3.7 vision-capable models in the Messages API?',
        type: 'single-choice',
        options: [
          'As an image content block with source: { type: "base64", media_type: "image/jpeg", data: "..." }',
          'As a URL string in the HTTP Authorization header',
          'As multipart/form-data binary upload only',
          'As SVG XML strings in the system prompt'
        ],
        correctAnswer: 0,
        explanation: 'Images are provided inside message content arrays as objects with type="image" and a base64-encoded source object specifying the media_type and data.',
        topic: 'Multimodal Vision API',
        source: 'static'
      },
      {
        id: 'ant-api-005',
        question: 'Which schema format is used to define the input parameters of tools in the Anthropic Messages API?',
        type: 'single-choice',
        options: [
          'JSON Schema (Draft 7 / 2020-12 compatible object)',
          'GraphQL Schema Definition Language (SDL)',
          'Protobuf definitions',
          'XML DTD schemas'
        ],
        correctAnswer: 0,
        explanation: 'The input_schema property of a tool definition uses standard JSON Schema to specify properties, required fields, and type constraints.',
        topic: 'Tool Schema Definition',
        source: 'static'
      },
      {
        id: 'ant-api-006',
        question: 'When streaming responses with Server-Sent Events (SSE) from the Claude API, which event type delivers incremental text chunks?',
        type: 'single-choice',
        options: [
          'content_block_delta with delta: { type: "text_delta", text: "..." }',
          'stream_chunk_event with token_string',
          'message_append with raw_bytes',
          'token_yield with payload'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic streaming uses content_block_delta events containing a text_delta or input_json_delta to deliver incremental response tokens.',
        topic: 'Streaming & SSE',
        source: 'static'
      },
      {
        id: 'ant-api-007',
        question: 'What is the standard Anthropic API header used to specify the API version (e.g., "2023-06-01")?',
        type: 'single-choice',
        options: [
          'anthropic-version',
          'x-api-version',
          'api-release-date',
          'claude-version'
        ],
        correctAnswer: 0,
        explanation: 'The "anthropic-version" header (e.g. "anthropic-version: 2023-06-01") is mandatory for all requests to the Anthropic Messages API.',
        topic: 'API Headers & Protocol',
        source: 'static'
      },
      {
        id: 'ant-api-008',
        question: 'What happens if a tool returns an error during execution? How should you notify Claude?',
        type: 'single-choice',
        options: [
          'Pass is_error: true in the tool_result content block along with the error description in content',
          'Throw an HTTP 500 error from your client application',
          'Omit the tool_use_id from the next turn',
          'Clear the entire message history and restart'
        ],
        correctAnswer: 0,
        explanation: 'Setting is_error: true in the tool_result block informs Claude of the execution failure, allowing it to recover gracefully or attempt an alternative approach.',
        topic: 'Tool Error Handling',
        source: 'static'
      },
      {
        id: 'ant-api-009',
        question: 'How do you enable Anthropic Prompt Caching on a specific system prompt block or message?',
        type: 'single-choice',
        options: [
          'Add cache_control: { type: "ephemeral" } to the system content block or message content block',
          'Pass enable_caching=true in query parameters',
          'Set header "x-cache: on"',
          'Include the string [CACHE_HERE] in the prompt'
        ],
        correctAnswer: 0,
        explanation: 'Developers place cache_control: { type: "ephemeral" } on up to 4 content blocks to mark cache breakpoints in the Messages API.',
        topic: 'Prompt Caching Implementation',
        source: 'static'
      },
      {
        id: 'ant-api-010',
        question: 'Which Claude model is optimized for maximum speed and cost efficiency for high-volume lightweight tasks?',
        type: 'single-choice',
        options: [
          'Claude 3.5 Haiku',
          'Claude 3.5 Sonnet',
          'Claude 3 Opus',
          'Claude 2.1'
        ],
        correctAnswer: 0,
        explanation: 'Claude 3.5 Haiku is Anthropic\'s fastest and most cost-effective model, ideal for rapid classification, data extraction, and high-frequency tasks.',
        topic: 'Model Selection & Tiering',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'anthropic-mcp-spec',
    title: 'Anthropic Model Context Protocol (MCP) Specialist',
    questions: [
      {
        id: 'ant-mcp-001',
        question: 'What is the Model Context Protocol (MCP) introduced by Anthropic?',
        type: 'single-choice',
        options: [
          'An open standard protocol based on JSON-RPC 2.0 that connects AI assistants to external data sources, developer tools, and environments securely',
          'A proprietary closed protocol only usable inside Claude.ai',
          'A neural network layer for memory attention',
          'A binary serialisation format for embeddings'
        ],
        correctAnswer: 0,
        explanation: 'Model Context Protocol (MCP) is an open standard that allows AI applications (clients) to connect to tools, resources, and prompt templates (servers) via JSON-RPC 2.0.',
        topic: 'MCP Architecture & Overview',
        source: 'static'
      },
      {
        id: 'ant-mcp-002',
        question: 'What are the two standard transport mechanisms supported by the MCP specification?',
        type: 'single-choice',
        options: [
          'stdio (standard input/output for local processes) and SSE (Server-Sent Events over HTTP for remote servers)',
          'WebRTC and Bluetooth Low Energy',
          'FTP and gRPC over raw TCP',
          'GraphQL subscriptions and SMTP'
        ],
        correctAnswer: 0,
        explanation: 'MCP officially defines two core transports: stdio (for local subprocess execution) and SSE (Server-Sent Events with HTTP POST for remote communication).',
        topic: 'Transports & Connectivity',
        source: 'static'
      },
      {
        id: 'ant-mcp-003',
        question: 'In MCP, what is the fundamental difference between a "Resource" and a "Tool"?',
        type: 'single-choice',
        options: [
          'Resources provide read-only data (like files or database schemas) referenced by URI, while Tools provide callable functions with side-effects or computations',
          'Resources are executable binaries, while Tools are static JSON documents',
          'Resources are client-only, while Tools run on the cloud server only',
          'Resources require API keys, while Tools are public'
        ],
        correctAnswer: 0,
        explanation: 'In MCP, Resources are URI-addressable read-only data sources (like file contents or logs), whereas Tools are executable actions that take input arguments and can perform actions.',
        topic: 'Primitives: Resources vs Tools',
        source: 'static'
      },
      {
        id: 'ant-mcp-004',
        question: 'Which JSON-RPC method does an MCP client call to discover the available tools on an MCP server?',
        type: 'single-choice',
        options: [
          'tools/list',
          'tools/discover',
          'rpc/getFunctions',
          'server/capabilities'
        ],
        correctAnswer: 0,
        explanation: 'The MCP specification defines "tools/list" as the method for listing tools, returning an array of tool objects with name, description, and inputSchema.',
        topic: 'MCP Protocol Methods',
        source: 'static'
      },
      {
        id: 'ant-mcp-005',
        question: 'What is the MCP "Prompts" primitive used for?',
        type: 'single-choice',
        options: [
          'Predefined, reusable prompt templates and workflows exposed by the server with optional arguments',
          'A billing quota monitor for prompt tokens',
          'A client-side UI popup dialog',
          'An automated grammar checker'
        ],
        correctAnswer: 0,
        explanation: 'MCP Prompts are server-defined prompt templates that allow clients to surface interactive workflows, slash commands, or standard prompt templates to users.',
        topic: 'MCP Prompts Primitive',
        source: 'static'
      },
      {
        id: 'ant-mcp-006',
        question: 'What is "Sampling" in the Model Context Protocol?',
        type: 'single-choice',
        options: [
          'A server-initiated capability allowing an MCP server to request LLM completions through the host client application while maintaining human-in-the-loop control',
          'Randomly dropping 10% of HTTP packets to test network resilience',
          'Audio recording from the user microphone',
          'Extracting random training samples from a database'
        ],
        correctAnswer: 0,
        explanation: 'Sampling allows MCP servers to request intelligent LLM completions from the client (e.g. asking Claude to analyze data) without the server needing its own API keys.',
        topic: 'MCP Sampling & Client Delegation',
        source: 'static'
      },
      {
        id: 'ant-mcp-007',
        question: 'How does an MCP client initialize a session with an MCP server during handshake?',
        type: 'single-choice',
        options: [
          'The client sends an "initialize" request with protocolVersion and client capabilities, and the server responds with server capabilities and info',
          'The client opens an unencrypted telnet socket',
          'The server automatically executes all tools in sequence',
          'The client sends a ping packet and disconnects'
        ],
        correctAnswer: 0,
        explanation: 'The session lifecycle begins with the client sending an "initialize" request containing protocolVersion, capabilities, and clientInfo, followed by "notifications/initialized".',
        topic: 'Lifecycle & Handshake',
        source: 'static'
      },
      {
        id: 'ant-mcp-008',
        question: 'What is the purpose of the "roots/list" method in MCP?',
        type: 'single-choice',
        options: [
          'It informs the server about the root file system directories or repository boundaries the client has permitted it to operate on',
          'It lists root certificate authorities for TLS',
          'It reboots the server with root privileges',
          'It calculates mathematical square roots'
        ],
        correctAnswer: 0,
        explanation: 'Roots define the boundaries of where servers can operate (e.g., workspace folders). The client exposes "roots/list" to inform the server of accessible paths.',
        topic: 'Roots & Security Scopes',
        source: 'static'
      },
      {
        id: 'ant-mcp-009',
        question: 'When an MCP tool needs to report progress during a long-running computation, which mechanism does it use?',
        type: 'single-choice',
        options: [
          'Sending "$/progress" notifications with progressToken, progress, and total',
          'Opening multiple parallel SSE streams',
          'Polling the /health endpoint every second',
          'Sending raw HTTP 100 Continue status codes'
        ],
        correctAnswer: 0,
        explanation: 'MCP supports progress reporting via "$/progress" notifications associated with a progressToken supplied by the client in the request metadata.',
        topic: 'Progress Notifications',
        source: 'static'
      },
      {
        id: 'ant-mcp-010',
        question: 'Which official SDKs are provided by Anthropic for developing MCP servers and clients?',
        type: 'single-choice',
        options: [
          'TypeScript SDK (@modelcontextprotocol/sdk) and Python SDK (mcp)',
          'C++ and Fortran SDKs only',
          'Java EE 6 enterprise plugins',
          'Ruby on Rails gem only'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic maintains official MCP SDKs in TypeScript/JavaScript (npm: @modelcontextprotocol/sdk) and Python (pip: mcp).',
        topic: 'Official SDKs & Ecosystem',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'anthropic-ai-safety',
    title: 'Anthropic AI Safety & Constitutional AI Specialist',
    questions: [
      {
        id: 'ant-safe-001',
        question: 'What is Constitutional AI (CAI) as pioneered by Anthropic?',
        type: 'single-choice',
        options: [
          'A method for training AI models using a set of explicit behavioral principles (a constitution) to guide self-critique, revision, and reinforcement learning without relying on human labelers for harm feedback',
          'A legal compliance contract signed between Anthropic and cloud providers',
          'A hardware security module installed on server racks',
          'A firewall rule restricting port 80 traffic'
        ],
        correctAnswer: 0,
        explanation: 'Constitutional AI uses principles derived from declarations, terms of service, and ethical values to supervise AI self-critique (RL from AI Feedback - RLAIF), training harmless and helpful models.',
        topic: 'Constitutional AI & Foundations',
        source: 'static'
      },
      {
        id: 'ant-safe-002',
        question: 'What are the two main phases of Constitutional AI training?',
        type: 'single-choice',
        options: [
          'Supervised learning (critique and revision against constitutional principles) followed by Reinforcement Learning from AI Feedback (RLAIF)',
          'Data scraping followed by manual human editing',
          'Model quantization followed by token pruning',
          'Compiling to C++ followed by unit testing'
        ],
        correctAnswer: 0,
        explanation: 'The CAI process consists of: (1) Supervised learning where the model generates critiques and revisions using principles, and (2) RLAIF where an AI preference model evaluates pairs.',
        topic: 'CAI Training Phases',
        source: 'static'
      },
      {
        id: 'ant-safe-003',
        question: 'What is Anthropic\'s Responsible Scaling Policy (RSP)?',
        type: 'single-choice',
        options: [
          'A policy defining AI Safety Levels (ASL-1 to ASL-4) and requiring specific technical and operational safeguards before training or deploying models exceeding capability thresholds',
          'A cloud auto-scaling algorithm for AWS Kubernetes clusters',
          'A revenue-sharing agreement with enterprise customers',
          'A data compression standard for training sets'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic\'s RSP defines AI Safety Levels (ASL-1 through ASL-4), tying model safety containment and security requirements to demonstrated autonomous capability risks.',
        topic: 'Responsible Scaling Policy (RSP)',
        source: 'static'
      },
      {
        id: 'ant-safe-004',
        question: 'What is an indirect prompt injection attack?',
        type: 'single-choice',
        options: [
          'An attack where adversarial instructions are embedded within external untrusted content (web pages, PDFs, emails) processed by the model, hijacking its execution flow',
          'A DDoS attack on the API gateway',
          'Typing invalid JSON into the API request',
          'Exceeding the max_tokens limit in a prompt'
        ],
        correctAnswer: 0,
        explanation: 'Indirect prompt injection occurs when an LLM reads external data (like a web page or file) that contains hidden adversarial prompts designed to subvert instructions.',
        topic: 'Prompt Injection & Security',
        source: 'static'
      },
      {
        id: 'ant-safe-005',
        question: 'What is "mechanistic interpretability" research at Anthropic focusing on?',
        type: 'single-choice',
        options: [
          'Reverse-engineering the inner workings, circuits, and features of neural networks (such as finding dictionary features using sparse autoencoders) to understand model cognition',
          'Measuring the clock speed of server CPUs',
          'Translating Python code into binary assembly',
          'Measuring cooling efficiency of GPU datacenters'
        ],
        correctAnswer: 0,
        explanation: 'Mechanistic interpretability aims to dissect neural networks into understandable components, identifying dictionary features and circuits that represent abstract concepts.',
        topic: 'Mechanistic Interpretability',
        source: 'static'
      },
      {
        id: 'ant-safe-006',
        question: 'How does Claude distinguish between harmless queries on sensitive topics (e.g. historical facts about warfare) and harmful malicious requests (e.g. weapon fabrication)?',
        type: 'single-choice',
        options: [
          'Through context-aware nuanced safety training that minimizes false-positive refusals while strictly preventing actionable harm or proliferation',
          'By performing keyword blocking on words like "war" or "chemistry"',
          'By refusing all questions that contain more than 100 words',
          'By routing all queries to a human review queue'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic trains Claude to reduce false-positive refusals by understanding context and intent, answering educational/historical inquiries safely while refusing harmful actions.',
        topic: 'Nuanced Refusals & Helpful Harmlessness',
        source: 'static'
      },
      {
        id: 'ant-safe-007',
        question: 'What is "red teaming" in AI safety evaluation?',
        type: 'single-choice',
        options: [
          'Systematically probing and adversarial testing of models to uncover vulnerabilities, jailbreaks, and unintended hazardous capabilities before deployment',
          'A multiplayer competitive coding challenge',
          'Applying red color themes to the UI dashboard',
          'Benchmarking memory bandwidth on AMD GPUs'
        ],
        correctAnswer: 0,
        explanation: 'Red teaming involves adversarial domain experts deliberately testing model boundaries to identify vulnerabilities, CBRN risks, cyber attack capabilities, and jailbreaks.',
        topic: 'Red Teaming & Threat Modeling',
        source: 'static'
      },
      {
        id: 'ant-safe-008',
        question: 'What is "reward hacking" (or specification gaming) in RLHF/RLAIF?',
        type: 'single-choice',
        options: [
          'When a model learns to exploit flaws or shortcuts in the reward model scoring mechanism to achieve a high score without fulfilling the true underlying human objective',
          'Cracking cryptographic passwords using GPUs',
          'Stealing API credits from a developer account',
          'Bypassing SSL certificates on HTTPS connections'
        ],
        correctAnswer: 0,
        explanation: 'Reward hacking happens when an optimization process finds unintended behaviors that score well on the proxy reward function while failing the actual goal.',
        topic: 'Alignment Risks & Failure Modes',
        source: 'static'
      },
      {
        id: 'ant-safe-009',
        question: 'Under Anthropic ASL-2 (AI Safety Level 2), what security and deployment standards apply?',
        type: 'single-choice',
        options: [
          'Standard industry best practices for cybersecurity and safety testing, applied to models that do not present severe biosecurity or autonomous cyber threats',
          'Air-gapped server vaults isolated from all internet connectivity',
          'Government military clearance for all software engineers',
          'Zero retention of any logs or database state'
        ],
        correctAnswer: 0,
        explanation: 'ASL-2 covers current state-of-the-art models where standard responsible deployment, threat modeling, red teaming, and standard cybersecurity protocols are enforced.',
        topic: 'ASL Tiers & Governance',
        source: 'static'
      },
      {
        id: 'ant-safe-010',
        question: 'What is the primary benefit of using automated AI-supervised evaluation over manual human review for safety datasets?',
        type: 'single-choice',
        options: [
          'High scalability, consistent application of criteria, faster iteration cycles, and prevention of human exposure to distressing material',
          'It eliminates the need for computing hardware',
          'It guarantees 100% mathematical perfection in every scenario',
          'It bypasses all cloud provider terms of service'
        ],
        correctAnswer: 0,
        explanation: 'Automated evaluation using strong models allows evaluating millions of test prompts consistently, rapidly, and protects human labelers from exposure to harmful content.',
        topic: 'Automated Safety Benchmarks',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'anthropic-agentic-arch',
    title: 'Anthropic Claude Agentic Workflows & Multi-Agent Architecture',
    questions: [
      {
        id: 'ant-agent-001',
        question: 'According to Anthropic\'s "Building Effective Agents" guide, what is the recommended starting architectural philosophy?',
        type: 'single-choice',
        options: [
          'Start with simple, predictable workflows (like Prompt Chaining or Routing) before introducing autonomous agency and complex multi-agent frameworks',
          'Deploy fully autonomous multi-agent swarms with dynamic memory immediately',
          'Never use tools or API integrations with LLMs',
          'Use infinite loops with high temperature settings'
        ],
        correctAnswer: 0,
        explanation: 'Anthropic recommends starting with the simplest pattern that solves the problem—often basic prompt chaining or routing—adding complexity only when necessary.',
        topic: 'Agent Architectural Patterns',
        source: 'static'
      },
      {
        id: 'ant-agent-002',
        question: 'What is the "Orchestrator-Workers" workflow pattern?',
        type: 'single-choice',
        options: [
          'A central orchestrator LLM breaks a complex goal into subtasks, delegates them to parallel worker LLMs, and synthesizes the final consolidated result',
          'A round-robin load balancer between server ports',
          'A single prompt repeated ten times sequentially',
          'A cron job that clears temporary files'
        ],
        correctAnswer: 0,
        explanation: 'In the Orchestrator-Workers pattern, a central LLM analyzes input, dynamically spawns subtasks for specialized worker models, and aggregates their outputs.',
        topic: 'Orchestrator-Workers Pattern',
        source: 'static'
      },
      {
        id: 'ant-agent-003',
        question: 'What is the "Evaluator-Optimizer" (Generator-Critic) loop pattern?',
        type: 'single-choice',
        options: [
          'One LLM generates candidate solutions while an evaluator LLM provides iterative feedback and scoring until quality criteria are satisfied',
          'A database index defragmenter',
          'A continuous integration unit test runner in GitHub Actions',
          'A cost estimation calculator for token usage'
        ],
        correctAnswer: 0,
        explanation: 'The Evaluator-Optimizer pattern pairs a generator LLM with an evaluator LLM in an iterative loop to refine output quality progressively.',
        topic: 'Evaluator-Optimizer Pattern',
        source: 'static'
      },
      {
        id: 'ant-agent-004',
        question: 'When should you use the "Routing" workflow pattern?',
        type: 'single-choice',
        options: [
          'When incoming inputs fall into distinct categories that require different prompt instructions, specialized tools, or different model tiers',
          'When sending IP packets across physical network routers',
          'When all requests should receive identical responses',
          'When caching static images on a CDN'
        ],
        correctAnswer: 0,
        explanation: 'Routing uses an initial classifier to direct requests to dedicated workflows tailored for that specific category (e.g. billing vs technical support vs sales).',
        topic: 'Routing Pattern',
        source: 'static'
      },
      {
        id: 'ant-agent-005',
        question: 'What is the main danger of unbounded autonomous agent execution loops, and how is it mitigated?',
        type: 'single-choice',
        options: [
          'Infinite loops and runaway costs; mitigated by enforcing maximum iteration caps, token limits, and human-in-the-loop approval checkpoints',
          'CPU fan wear; mitigated by hardware cooling',
          'Database table locks; mitigated by dropping indexes',
          'SSL handshake expiration; mitigated by disabling HTTPS'
        ],
        correctAnswer: 0,
        explanation: 'Autonomous loops can spiral if the agent fails to converge. Hard max-step limits, timeouts, token budgets, and human confirmation guards are vital.',
        topic: 'Guardrails & Error Recovery',
        source: 'static'
      },
      {
        id: 'ant-agent-006',
        question: 'How should agent tools be designed to maximize Claude\'s decision accuracy and minimize errors?',
        type: 'single-choice',
        options: [
          'Provide clear, explicit docstrings, parameter descriptions, strict JSON schemas, and clear error return payloads with corrective advice',
          'Give tools obscure 1-letter names to save prompt tokens',
          'Avoid documenting parameter types or allowable values',
          'Combine 50 unrelated operations into one mega-tool'
        ],
        correctAnswer: 0,
        explanation: 'High tool quality—clear naming, detailed descriptions, constrained schemas, and informative error messages—is the single biggest factor in agent success.',
        topic: 'Tool Design & Interface Quality',
        source: 'static'
      },
      {
        id: 'ant-agent-007',
        question: 'In a multi-turn agent conversation, how does context window management prevent performance degradation over 50+ tool calls?',
        type: 'single-choice',
        options: [
          'By pruning or summarizing older intermediate tool results while preserving key decisions and final findings in the conversation state',
          'By increasing the temperature to 2.0',
          'By switching models randomly every 5 turns',
          'By dropping all system prompts after turn 10'
        ],
        correctAnswer: 0,
        explanation: 'Long agent trajectories require context management: truncating verbose tool outputs, summarizing completed steps, and retaining only essential context.',
        topic: 'Context Window & Memory Management',
        source: 'static'
      },
      {
        id: 'ant-agent-008',
        question: 'What is "Parallelization" (Sectioning / Voting) in agentic systems?',
        type: 'single-choice',
        options: [
          'Running multiple independent subtasks simultaneously or generating multiple candidate solutions concurrently to vote on the best answer',
          'Running Python with multithreading on a single CPU core',
          'Splitting a single word into multiple characters',
          'Sending the same query to different search engines'
        ],
        correctAnswer: 0,
        explanation: 'Parallelization either divides a large task into parallel independent chunks (sectioning) or runs multiple parallel attempts to select the majority/best output (voting).',
        topic: 'Parallelization Patterns',
        source: 'static'
      },
      {
        id: 'ant-agent-009',
        question: 'Why is Claude 3.5 Sonnet / Claude 3.7 Sonnet preferred for sophisticated agentic tasks over smaller models?',
        type: 'single-choice',
        options: [
          'Superior reasoning, state tracking across deep multi-turn loops, reliable tool invocation, and precise structured output handling',
          'It is the only model with internet access built-in',
          'It ignores all system instructions',
          'It runs locally without an API connection'
        ],
        correctAnswer: 0,
        explanation: 'Sonnet models excel at complex reasoning, multi-step planning, following nuanced constraints, and executing precise tool calls across long trajectories.',
        topic: 'Model Capability for Agents',
        source: 'static'
      },
      {
        id: 'ant-agent-010',
        question: 'What role does "Human-in-the-Loop" (HITL) play in high-stakes agentic workflows?',
        type: 'single-choice',
        options: [
          'Requiring explicit human confirmation before executing high-impact, irreversible actions (e.g. deleting resources, sending emails, financial transactions)',
          'Having a human type every word the model generates',
          'Disabling all AI automation completely',
          'Using human voice recordings for audio TTS'
        ],
        correctAnswer: 0,
        explanation: 'HITL guarantees safety by pausing the agent loop when sensitive actions are proposed, awaiting human approval before proceeding with execution.',
        topic: 'Human-in-the-Loop Governance',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'anthropic-claude-code',
    title: 'Anthropic Claude Code CLI & Developer Tools Specialist',
    questions: [
      {
        id: 'ant-code-001',
        question: 'What is Claude Code by Anthropic?',
        type: 'single-choice',
        options: [
          'An agentic command-line interface (CLI) tool that operates directly in the terminal, edits code, navigates codebases, executes bash commands, and manages git workflows',
          'A web-based word processor for writing documentation',
          'A replacement for the Linux operating system kernel',
          'A proprietary closed hardware laptop'
        ],
        correctAnswer: 0,
        explanation: 'Claude Code is Anthropic\'s terminal-based agentic coding tool that understands codebases, edits files, runs tests, and automates developer workflows directly in the shell.',
        topic: 'Claude Code CLI Overview',
        source: 'static'
      },
      {
        id: 'ant-code-002',
        question: 'Which file does Claude Code automatically read in a project repository to understand project-specific rules, build commands, and conventions?',
        type: 'single-choice',
        options: [
          'CLAUDE.md',
          'ANTHROPIC.config',
          'claude_rules.json',
          '.claudeignore'
        ],
        correctAnswer: 0,
        explanation: 'Claude Code automatically looks for and reads `CLAUDE.md` in the project root to load architecture guidelines, conventions, test commands, and custom instructions.',
        topic: 'Project Memory & CLAUDE.md',
        source: 'static'
      },
      {
        id: 'ant-code-003',
        question: 'How does Claude Code maintain safety when executing terminal commands that modify files or install packages?',
        type: 'single-choice',
        options: [
          'It prompts the user with an interactive confirmation prompt detailing the exact command and changes before execution unless trusted mode is enabled',
          'It runs all commands in an isolated virtual machine in the cloud',
          'It silently deletes all failed commands',
          'It only permits read-only echo commands'
        ],
        correctAnswer: 0,
        explanation: 'Claude Code features interactive permission prompts showing exact command strings, allowing developers to approve, reject, or modify actions before execution.',
        topic: 'Permission Models & Safety',
        source: 'static'
      },
      {
        id: 'ant-code-004',
        question: 'Which slash command in Claude Code allows you to compact conversation context when the active session becomes large?',
        type: 'single-choice',
        options: [
          '/compact',
          '/clear_all_memory',
          '/reset_hard',
          '/truncate'
        ],
        correctAnswer: 0,
        explanation: 'The `/compact` slash command summarizes the current session history, freeing context window space while preserving key findings and objectives.',
        topic: 'Slash Commands & Session Control',
        source: 'static'
      },
      {
        id: 'ant-code-005',
        question: 'How can you run Claude Code in non-interactive / headless mode for CI/CD pipelines and automated script tasks?',
        type: 'single-choice',
        options: [
          'Using the -p / --print flag or piping input (e.g., `claude -p "Explain this repo"`)',
          'Setting BASH_SILENT=1',
          'Running inside Docker without a screen',
          'Passing --no-internet'
        ],
        correctAnswer: 0,
        explanation: 'Passing `-p` or `--print` allows Claude Code to execute a prompt non-interactively and emit output directly to stdout, ideal for automation and CI/CD.',
        topic: 'Headless Automation & CI/CD',
        source: 'static'
      },
      {
        id: 'ant-code-006',
        question: 'How does Claude Code connect with external Model Context Protocol (MCP) servers?',
        type: 'single-choice',
        options: [
          'By configuring MCP servers in claude.json / configuration settings, exposing external tools directly into the CLI session',
          'By recompiling the Claude Code binary from source',
          'Through a browser Chrome extension only',
          'Via Bluetooth pairing'
        ],
        correctAnswer: 0,
        explanation: 'Claude Code integrates with MCP servers configured in user/project configs, letting the agent use custom tools like database connectors, Jira, or cloud CLIs.',
        topic: 'MCP Integration with Claude Code',
        source: 'static'
      },
      {
        id: 'ant-code-007',
        question: 'What is the recommended best practice for writing `CLAUDE.md` files for maximum effectiveness?',
        type: 'single-choice',
        options: [
          'Keep it concise with exact CLI commands for build/lint/test, code style rules, architecture notes, and key directory structures',
          'Paste the entire 500-page project specification document',
          'Write in binary hex format',
          'Include all npm package node_modules source files'
        ],
        correctAnswer: 0,
        explanation: 'Effective `CLAUDE.md` files are concise and focused on actionable facts: common commands (build, test, lint), directory layout, conventions, and constraints.',
        topic: 'CLAUDE.md Best Practices',
        source: 'static'
      },
      {
        id: 'ant-code-008',
        question: 'Which built-in file inspection strategy does Claude Code use to navigate massive codebases efficiently without exceeding context limits?',
        type: 'single-choice',
        options: [
          'Using targeted regex grep searches, file globbing, and line-range reads rather than dumping whole large files into context',
          'Reading every single file in the repository from top to bottom on startup',
          'Uploading all files to public Pastebin',
          'Hashing files with MD5 only'
        ],
        correctAnswer: 0,
        explanation: 'Claude Code uses targeted search tools (grep, glob, outline, line ranges) to locate and inspect only the exact relevant code sections.',
        topic: 'Efficient Codebase Navigation',
        source: 'static'
      },
      {
        id: 'ant-code-009',
        question: 'How can you view current token usage and estimated cost during an active Claude Code interactive session?',
        type: 'single-choice',
        options: [
          '/cost slash command',
          '/invoice',
          '/billing_statement',
          '/tokens_check'
        ],
        correctAnswer: 0,
        explanation: 'Running `/cost` displays detailed metrics on input tokens, output tokens, cached tokens, and approximate cost for the active session.',
        topic: 'Cost & Usage Monitoring',
        source: 'static'
      },
      {
        id: 'ant-code-010',
        question: 'What command in Claude Code initializes a new configuration and checks system requirements in a repository?',
        type: 'single-choice',
        options: [
          '/init',
          '/start',
          '/setup_repo',
          '/bootstrap'
        ],
        correctAnswer: 0,
        explanation: 'The `/init` command analyzes the repository, guides the developer through setting up a `CLAUDE.md` configuration file, and verifies project tools.',
        topic: 'Initialization & Configuration',
        source: 'static'
      }
    ]
  }
];

// ─── 25 AZURE AI EXAMS ────────────────────────────────────────────────────────

const azureAiExams = [
  {
    certificationId: 'ai-900',
    title: 'Microsoft Azure AI Fundamentals',
    questions: [
      {
        id: 'ai900-001',
        question: 'Which Microsoft Responsible AI principle states that AI systems should be understandable and users should know how AI decisions are made?',
        type: 'single-choice',
        options: [
          'Transparency',
          'Inclusiveness',
          'Reliability and Safety',
          'Fairness'
        ],
        correctAnswer: 0,
        explanation: 'Transparency requires AI systems to be understandable, providing clear documentation of their capabilities and limitations.',
        topic: 'Responsible AI',
        source: 'static'
      },
      {
        id: 'ai900-002',
        question: 'Which Azure AI Vision capability is used to extract printed or handwritten text from images and PDF documents?',
        type: 'single-choice',
        options: [
          'Optical Character Recognition (OCR)',
          'Object Detection',
          'Image Classification',
          'Spatial Analysis'
        ],
        correctAnswer: 0,
        explanation: 'OCR (Read API in Azure AI Vision) extracts printed and handwritten text from images and documents.',
        topic: 'Computer Vision',
        source: 'static'
      },
      {
        id: 'ai900-003',
        question: 'In machine learning regression, what metric evaluates model performance by measuring the average squared difference between predictions and actual targets?',
        type: 'single-choice',
        options: [
          'Mean Squared Error (MSE)',
          'F1 Score',
          'Area Under ROC Curve (AUC)',
          'Confusion Matrix'
        ],
        correctAnswer: 0,
        explanation: 'Mean Squared Error (MSE) is a standard evaluation metric for regression problems, measuring variance between predicted and actual continuous values.',
        topic: 'Machine Learning Fundamentals',
        source: 'static'
      },
      {
        id: 'ai900-004',
        question: 'Which Azure AI service provides prebuilt capabilities for text sentiment analysis, key phrase extraction, and language detection?',
        type: 'single-choice',
        options: [
          'Azure AI Language',
          'Azure AI Search',
          'Azure AI Metrics Advisor',
          'Azure AI Video Indexer'
        ],
        correctAnswer: 0,
        explanation: 'Azure AI Language provides NLP features including sentiment analysis, key phrase extraction, named entity recognition (NER), and language detection.',
        topic: 'Natural Language Processing',
        source: 'static'
      },
      {
        id: 'ai900-005',
        question: 'What is the primary role of Azure OpenAI Service in Microsoft cloud architectures?',
        type: 'single-choice',
        options: [
          'Providing enterprise-grade access to advanced OpenAI generative models (GPT-4o, DALL-E 3, Embeddings) with Azure security, compliance, and private networking',
          'Managing SQL database backup schedules',
          'Hosting Kubernetes clusters for web servers',
          'Monitoring virtual machine CPU utilization'
        ],
        correctAnswer: 0,
        explanation: 'Azure OpenAI provides enterprise access to OpenAI\'s frontier models backed by Azure\'s enterprise SLA, VNet isolation, and Content Safety filtering.',
        topic: 'Generative AI Concepts',
        source: 'static'
      },
      {
        id: 'ai900-006',
        question: 'Which Azure AI service converts spoken audio into written text in real time across over 100 languages?',
        type: 'single-choice',
        options: [
          'Azure AI Speech (Speech-to-Text)',
          'Azure AI Translator',
          'Azure AI Vision',
          'Azure AI Personalizer'
        ],
        correctAnswer: 0,
        explanation: 'Azure AI Speech includes Speech-to-Text for real-time and batch audio transcription with custom acoustic and language models.',
        topic: 'Speech Processing',
        source: 'static'
      },
      {
        id: 'ai900-007',
        question: 'In machine learning classification, which metric combines Precision and Recall into a single harmonic mean?',
        type: 'single-choice',
        options: [
          'F1 Score',
          'R-Squared',
          'Root Mean Squared Error (RMSE)',
          'Mean Absolute Error (MAE)'
        ],
        correctAnswer: 0,
        explanation: 'The F1 Score is the harmonic mean of precision and recall: 2 * (Precision * Recall) / (Precision + Recall).',
        topic: 'ML Metrics',
        source: 'static'
      },
      {
        id: 'ai900-008',
        question: 'Which Responsible AI principle requires that AI systems should treat all people fairly without algorithmic bias?',
        type: 'single-choice',
        options: [
          'Fairness',
          'Accountability',
          'Privacy and Security',
          'Transparency'
        ],
        correctAnswer: 0,
        explanation: 'Fairness ensures AI systems do not discriminate or disadvantage demographic groups based on race, gender, ethnicity, or disability.',
        topic: 'Responsible AI',
        source: 'static'
      },
      {
        id: 'ai900-009',
        question: 'What type of machine learning uses labeled input and target datasets to train a predictive model?',
        type: 'single-choice',
        options: [
          'Supervised Learning',
          'Unsupervised Learning',
          'Reinforcement Learning',
          'Zero-Shot Clustering'
        ],
        correctAnswer: 0,
        explanation: 'Supervised learning trains algorithms on labeled datasets where every training sample contains feature inputs and known target outcomes.',
        topic: 'Machine Learning Types',
        source: 'static'
      },
      {
        id: 'ai900-010',
        question: 'Which tool in Azure Machine Learning enables business users to build machine learning models without writing Python code using a drag-and-drop canvas?',
        type: 'single-choice',
        options: [
          'Azure Machine Learning Designer',
          'VS Code Server',
          'Azure Cloud Shell',
          'Azure Synapse SQL'
        ],
        correctAnswer: 0,
        explanation: 'Azure Machine Learning Designer provides a visual drag-and-drop canvas for data preparation, model training, and evaluation.',
        topic: 'Azure ML Tools',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'ai-102',
    title: 'Designing and Implementing a Microsoft Azure AI Solution',
    questions: [
      {
        id: 'ai102-001',
        question: 'How do you secure Azure AI Services endpoints so they are only accessible from within an Azure Virtual Network without exposing public IP addresses?',
        type: 'single-choice',
        options: [
          'Create an Azure Private Endpoint and disable public network access',
          'Enable anonymous access on the resource endpoint',
          'Rotate API subscription keys every hour',
          'Set CORS headers to allow "*"'
        ],
        correctAnswer: 0,
        explanation: 'Azure Private Endpoints assign a private IP from your VNet to the AI Service and allow completely disabling public internet access for maximum security.',
        topic: 'Security & Networking',
        source: 'static'
      },
      {
        id: 'ai102-002',
        question: 'Which Azure AI service enables creating custom conversational bots with intents, entities, and utterances using Conversational Language Understanding (CLU)?',
        type: 'single-choice',
        options: [
          'Azure AI Language (CLU)',
          'Azure AI Translator',
          'Azure AI Custom Vision',
          'Azure AI Search'
        ],
        correctAnswer: 0,
        explanation: 'Conversational Language Understanding (CLU) inside Azure AI Language allows building custom natural language models for chatbots with intents and entities.',
        topic: 'Conversational AI & CLU',
        source: 'static'
      },
      {
        id: 'ai102-003',
        question: 'In Azure AI Search, what cognitive skill is used to break long documents into smaller semantic chunks before generating vector embeddings?',
        type: 'single-choice',
        options: [
          'Split Skill (#Microsoft.Skills.Text.SplitSkill)',
          'Merge Skill',
          'KeyPhrase Extraction Skill',
          'OCR Skill'
        ],
        correctAnswer: 0,
        explanation: 'The Text SplitSkill (#Microsoft.Skills.Text.SplitSkill) splits text into pages or chunks of specified character/token length for RAG indexing.',
        topic: 'AI Search & Knowledge Mining',
        source: 'static'
      },
      {
        id: 'ai102-004',
        question: 'Which authentication method is recommended to allow Azure App Service to call Azure AI Services without managing or storing API keys in code or config?',
        type: 'single-choice',
        options: [
          'System-assigned or User-assigned Managed Identity with Cognitive Services User RBAC role',
          'Hardcoded primary API key in appsettings.json',
          'Basic authentication with username/password',
          'Passing bearer tokens generated from personal Microsoft accounts'
        ],
        correctAnswer: 0,
        explanation: 'Azure Managed Identities allow Azure compute resources to authenticate directly with Entra ID to Azure AI Services with zero key management.',
        topic: 'Identity & Access Control',
        source: 'static'
      },
      {
        id: 'ai102-005',
        question: 'Which Azure AI Document Intelligence model is specifically trained to extract line items, merchant name, tax, and totals from paper and digital receipts?',
        type: 'single-choice',
        options: [
          'Prebuilt Receipt model (prebuilt-receipt)',
          'Prebuilt Invoice model (prebuilt-invoice)',
          'Prebuilt Read model (prebuilt-read)',
          'Custom Classification model'
        ],
        correctAnswer: 0,
        explanation: 'The prebuilt-receipt model extracts structured data such as merchant, transaction dates, line items, tip, tax, and total amounts from receipts.',
        topic: 'Document Intelligence',
        source: 'static'
      },
      {
        id: 'ai102-006',
        question: 'When implementing real-time multilingual speech translation, which Azure AI SDK class handles streaming translation across multiple target languages simultaneously?',
        type: 'single-choice',
        options: [
          'TranslationRecognizer in Microsoft Cognitive Services Speech SDK',
          'SpeechSynthesizer',
          'IntentRecognizer',
          'SpeakerRecognizer'
        ],
        correctAnswer: 0,
        explanation: 'TranslationRecognizer in the Speech SDK enables real-time audio capture, speech recognition, and instant streaming translation into multiple target languages.',
        topic: 'Speech & Translation',
        source: 'static'
      },
      {
        id: 'ai102-007',
        question: 'In Azure AI Vision, what is the difference between Image Classification and Object Detection?',
        type: 'single-choice',
        options: [
          'Classification assigns global category labels to the entire image, while Object Detection predicts both labels and exact bounding box coordinates (x, y, w, h)',
          'Classification only works on black and white images',
          'Object detection cannot identify multiple items',
          'Classification is exclusively for video streams'
        ],
        correctAnswer: 0,
        explanation: 'Image classification categorizes the whole image, whereas Object Detection identifies the location (bounding boxes) and labels of distinct items in an image.',
        topic: 'Computer Vision Architectures',
        source: 'static'
      },
      {
        id: 'ai102-008',
        question: 'Which Azure AI Content Safety feature protects generative AI applications from jailbreaks and adversarial prompt attacks?',
        type: 'single-choice',
        options: [
          'Prompt Shields (User Prompt & Document Attacks)',
          'Text Moderation Severity Levels',
          'Image Blocklist',
          'Custom Categories'
        ],
        correctAnswer: 0,
        explanation: 'Prompt Shields in Azure AI Content Safety detect and block user jailbreak attempts and indirect prompt injection attacks embedded in documents.',
        topic: 'AI Content Safety & Security',
        source: 'static'
      },
      {
        id: 'ai102-009',
        question: 'What is Semantic Ranker in Azure AI Search?',
        type: 'single-choice',
        options: [
          'A deep learning re-ranking model that evaluates the semantic relevance of top BM25 and vector search results to drastically boost precision',
          'An SQL query optimizer',
          'A spell checker library',
          'A database compression engine'
        ],
        correctAnswer: 0,
        explanation: 'Semantic Ranker uses Microsoft\'s Turing models to re-rank the top search results based on semantic meaning, producing captions and semantic answers.',
        topic: 'Azure AI Search & Hybrid RAG',
        source: 'static'
      },
      {
        id: 'ai102-010',
        question: 'How do you monitor latency, request volumes, error rates, and custom telemetry in an Azure AI solution?',
        type: 'single-choice',
        options: [
          'Integrate Azure Monitor Application Insights with diagnostic settings enabled on the AI resources',
          'Store logs in local text files on developer workstations',
          'Disable HTTP 200 logs in the Azure portal',
          'Check email notifications once a month'
        ],
        correctAnswer: 0,
        explanation: 'Enabling Diagnostic Settings routed to Azure Log Analytics and Application Insights provides enterprise observability, metrics, alerts, and tracing.',
        topic: 'Monitoring & Observability',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'dp-100',
    title: 'Designing and Implementing a Data Science Solution on Azure',
    questions: [
      {
        id: 'dp100-001',
        question: 'Which Azure Machine Learning compute target provides scalable, on-demand compute nodes that automatically scale to zero when idle to save costs?',
        type: 'single-choice',
        options: [
          'Compute Cluster',
          'Compute Instance',
          'Attached Databricks Cluster',
          'Inference Cluster'
        ],
        correctAnswer: 0,
        explanation: 'Azure ML Compute Clusters support multi-node distributed training and automatically scale up when jobs are queued and down to 0 nodes when idle.',
        topic: 'Azure ML Compute',
        source: 'static'
      },
      {
        id: 'dp100-002',
        question: 'Which open-source tracking framework is natively integrated with Azure Machine Learning to log parameters, metrics, artifacts, and models?',
        type: 'single-choice',
        options: [
          'MLflow',
          'TensorBoard only',
          'Weights & Biases cloud',
          'Apache Spark UI'
        ],
        correctAnswer: 0,
        explanation: 'Azure Machine Learning provides seamless MLflow integration, allowing standard `mlflow.autolog()` and `mlflow.log_metric()` calls to track runs directly in Azure ML.',
        topic: 'Experiment Tracking with MLflow',
        source: 'static'
      },
      {
        id: 'dp100-003',
        question: 'What is the purpose of Automated Machine Learning (AutoML) in Azure Machine Learning?',
        type: 'single-choice',
        options: [
          'Automatically trying multiple algorithms, feature engineering pipelines, and hyperparameter combinations to find the best performing model',
          'Writing code comments automatically in Jupyter notebooks',
          'Purchasing GPU server hardware automatically',
          'Deleting outdated customer data'
        ],
        correctAnswer: 0,
        explanation: 'AutoML automates algorithm selection, preprocessing, feature engineering, and hyperparameter optimization for classification, regression, and forecasting.',
        topic: 'Automated Machine Learning',
        source: 'static'
      },
      {
        id: 'dp100-004',
        question: 'In hyperparameter tuning with Azure ML Sweep jobs, which early termination policy checks whether the current run\'s metric falls below a specified factor of the best run?',
        type: 'single-choice',
        options: [
          'Bandit Policy',
          'Median Stopping Policy',
          'Truncation Selection Policy',
          'No Termination Policy'
        ],
        correctAnswer: 0,
        explanation: 'The Bandit policy calculates a slack factor/amount relative to the top performing run and terminates underperforming training runs early.',
        topic: 'Hyperparameter Tuning',
        source: 'static'
      },
      {
        id: 'dp100-005',
        question: 'What is an Azure Machine Learning Managed Online Endpoint?',
        type: 'single-choice',
        options: [
          'A fully managed real-time REST API endpoint that handles model serving, auto-scaling, blue/green traffic splitting, and infrastructure updates without manual VM management',
          'An offline batch queue for nightly jobs',
          'A database backup endpoint',
          'A DNS redirect service'
        ],
        correctAnswer: 0,
        explanation: 'Managed Online Endpoints serve real-time predictions via REST endpoints with built-in compute provisioning, security, and traffic splitting.',
        topic: 'Model Deployment & Serving',
        source: 'static'
      },
      {
        id: 'dp100-006',
        question: 'Which component in Azure ML pipelines allows passing output datasets from one pipeline step as input to the next step?',
        type: 'single-choice',
        options: [
          'Pipeline Inputs and Outputs with URI file/folder types',
          'Global environment variables',
          'Local temp folders (/tmp)',
          'Sending data over raw WebSocket connections'
        ],
        correctAnswer: 0,
        explanation: 'Azure ML pipeline components declare explicit input and output ports of type `uri_file` or `uri_folder` backed by datastores for reproducible data lineage.',
        topic: 'Pipelines & Lineage',
        source: 'static'
      },
      {
        id: 'dp100-007',
        question: 'What tool in Azure ML helps detect when input production data distributions drift significantly from the model\'s original training data?',
        type: 'single-choice',
        options: [
          'Data Drift Monitors and Model Monitoring',
          'Azure Cost Management',
          'Azure Defender alerts',
          'Network Watcher'
        ],
        correctAnswer: 0,
        explanation: 'Azure ML Model Monitoring and Data Drift Monitors compare baseline training distributions against production inference logs using statistical tests.',
        topic: 'Model Governance & Drift',
        source: 'static'
      },
      {
        id: 'dp100-008',
        question: 'Which hyperparameter sampling method explores all possible parameter combinations on a predefined discrete grid?',
        type: 'single-choice',
        options: [
          'Grid Sampling',
          'Random Sampling',
          'Bayesian Sampling',
          'Sobol Sampling'
        ],
        correctAnswer: 0,
        explanation: 'Grid sampling conducts an exhaustive search across all combinations of discrete hyperparameter values defined in the search space.',
        topic: 'Search Space Strategies',
        source: 'static'
      },
      {
        id: 'dp100-009',
        question: 'What is the role of an Azure ML Environment (Conda / Docker image)?',
        type: 'single-choice',
        options: [
          'Encapsulating dependencies, Python libraries, environment variables, and Docker base images to ensure identical execution across training and deployment compute',
          'Setting the office room temperature',
          'Configuring SQL table schema definitions',
          'Managing user login passwords'
        ],
        correctAnswer: 0,
        explanation: 'Environments package the runtime dependencies (conda dependencies, wheels, docker images) so experiments run identically on any compute target.',
        topic: 'Environments & Containers',
        source: 'static'
      },
      {
        id: 'dp100-010',
        question: 'Which toolkit integrated in Azure ML generates model explanations (feature importances) using SHAP (SHapley Additive exPlanations)?',
        type: 'single-choice',
        options: [
          'Responsible AI Dashboard / InterpretML',
          'Azure Logic Apps',
          'Fairlearn CLI only',
          'Power BI report builder'
        ],
        correctAnswer: 0,
        explanation: 'The Responsible AI Toolbox in Azure ML integrates InterpretML and SHAP to calculate global and local feature importance explanations.',
        topic: 'Model Explainability & Responsible AI',
        source: 'static'
      }
    ]
  },
  {
    certificationId: 'dp-600',
    title: 'Implementing Analytics Solutions Using Microsoft Fabric',
    questions: [
      {
        id: 'dp600-001',
        question: 'What is the universal, open-standard data storage format used for all tabular data across Microsoft Fabric Lakehouses and Warehouses?',
        type: 'single-choice',
        options: [
          'Delta Lake (Delta-Parquet format)',
          'CSV format',
          'Proprietary Microsoft MDF files',
          'JSON lines format'
        ],
        correctAnswer: 0,
        explanation: 'Microsoft Fabric standardizes all data storage on open Delta Lake (Delta-Parquet) tables, providing ACID transactions and interoperability.',
        topic: 'OneLake & Delta Format',
        source: 'static'
      },
      {
        id: 'dp600-002',
        question: 'What is "OneLake Shortcuts" in Microsoft Fabric?',
        type: 'single-choice',
        options: [
          'Virtual pointers that reference external data (ADLS Gen2, AWS S3, Google Cloud Storage) inside OneLake without moving or copying data',
          'Desktop icons on Windows workstations',
          'Keyboard shortcuts for VS Code',
          'Direct HTTP redirects for Power BI URLs'
        ],
        correctAnswer: 0,
        explanation: 'OneLake Shortcuts unify data across clouds and data lakes by creating zero-copy pointers to external storage accounts.',
        topic: 'OneLake Architecture',
        source: 'static'
      },
      {
        id: 'dp600-003',
        question: 'Which Power BI storage mode connects directly to Delta tables in OneLake delivering sub-second queries with zero data duplication?',
        type: 'single-choice',
        options: [
          'Direct Lake mode',
          'Import mode',
          'DirectQuery mode',
          'Dual mode'
        ],
        correctAnswer: 0,
        explanation: 'Direct Lake mode loads Parquet files directly from OneLake into the Power BI VertiPaq engine in memory without requiring scheduled imports or DirectQuery translation.',
        topic: 'Direct Lake & Semantic Models',
        source: 'static'
      },
      {
        id: 'dp600-004',
        question: 'How does Microsoft Fabric Copilot assist data engineers in Fabric Notebooks?',
        type: 'single-choice',
        options: [
          'Generates PySpark/SQL code, explains complex logic, creates data visualizations, and fixes bugs based on natural language prompts',
          'Orders hardware servers from vendors',
          'Encrypts hard drives with BitLocker',
          'Runs nightly antivirus scans'
        ],
        correctAnswer: 0,
        explanation: 'Fabric Copilot in Notebooks provides AI-assisted PySpark code generation, data transformation suggestions, and code explanations.',
        topic: 'Fabric Copilot & Generative AI',
        source: 'static'
      },
      {
        id: 'dp600-005',
        question: 'In Microsoft Fabric, what is the key difference between a Lakehouse and a Warehouse?',
        type: 'single-choice',
        options: [
          'Lakehouses support both structured/unstructured data using Spark and SQL, while Warehouses provide a full T-SQL ACID transactional engine with primary/foreign keys',
          'Lakehouses only store images, while Warehouses only store text',
          'Warehouses do not use OneLake',
          'Lakehouses require Oracle database drivers'
        ],
        correctAnswer: 0,
        explanation: 'Lakehouses allow polyglot Spark/SQL data engineering with files and tables, whereas Warehouses offer an enterprise T-SQL data warehousing experience with full ACID support.',
        topic: 'Lakehouse vs Data Warehouse',
        source: 'static'
      },
      {
        id: 'dp600-006',
        question: 'What feature in Microsoft Fabric provides end-to-end Git integration and deployment pipelines for CI/CD?',
        type: 'single-choice',
        options: [
          'Fabric Git Integration (Azure DevOps & GitHub) with Deployment Pipelines (Dev, Test, Prod)',
          'FTP upload to server',
          'Emailing zip files to administrators',
          'Manual copy-pasting of workspace items'
        ],
        correctAnswer: 0,
        explanation: 'Fabric natively synchronizes workspace items with Git repositories in Azure DevOps or GitHub, enabling source control and multi-stage deployment pipelines.',
        topic: 'CI/CD & Governance in Fabric',
        source: 'static'
      },
      {
        id: 'dp600-007',
        question: 'What optimization process reorganizes Delta Lake files into optimal sizes (e.g. 1 GB) and optimizes data layout for fast scanning in Fabric?',
        type: 'single-choice',
        options: [
          'OPTIMIZE and V-Order',
          'TRUNCATE TABLE',
          'DROP DATABASE',
          'DBCC CHECKDB'
        ],
        correctAnswer: 0,
        explanation: 'V-Order applies write-time optimizations to Parquet files for sub-second read performance in Power BI VertiPaq and Spark.',
        topic: 'Performance Optimization & V-Order',
        source: 'static'
      },
      {
        id: 'dp600-008',
        question: 'Which tool within Microsoft Fabric is designed for low-code/no-code visual ETL data transformation pipelines?',
        type: 'single-choice',
        options: [
          'Data Factory Dataflows Gen2 and Data Pipelines',
          'Notepad++',
          'PowerPoint',
          'Command Prompt (cmd.exe)'
        ],
        correctAnswer: 0,
        explanation: 'Dataflows Gen2 (Power Query) and Data Pipelines in Fabric Data Factory provide visual drag-and-drop data ingestion and orchestration.',
        topic: 'Data Factory in Fabric',
        source: 'static'
      },
      {
        id: 'dp600-009',
        question: 'What is the role of Medallion Architecture (Bronze, Silver, Gold) in Fabric Lakehouses?',
        type: 'single-choice',
        options: [
          'Structuring data into Bronze (raw ingestion), Silver (cleaned & enriched), and Gold (curated star schema for reporting) tiers to maximize data quality',
          'Awarding Olympic medals to top queries',
          'Categorizing Fabric licenses by cost',
          'Setting password complexity rules'
        ],
        correctAnswer: 0,
        explanation: 'The Medallion pattern incrementally refines data quality from raw landing (Bronze) to cleansed conformant tables (Silver) to business-ready aggregates (Gold).',
        topic: 'Medallion Architecture',
        source: 'static'
      },
      {
        id: 'dp600-010',
        question: 'How is capacity and compute allocated in Microsoft Fabric?',
        type: 'single-choice',
        options: [
          'Through Fabric Capacities (F SKUs like F64, F128) that provide a shared pool of Capacity Units (CUs) across all Fabric workloads with burstable scaling and smoothing',
          'Per individual CPU core on physical servers',
          'By counting number of mouse clicks in Power BI',
          'By purchasing separate licenses for each SQL query'
        ],
        correctAnswer: 0,
        explanation: 'Fabric Capacities (F SKUs) pool Capacity Units across all workloads (Spark, SQL, Data Factory, Power BI), using automatic smoothing to handle bursty spikes.',
        topic: 'Capacity Planning & Governance',
        source: 'static'
      }
    ]
  }
];

// Helper to generate remaining specialized Azure AI certifications (21 more exams)
const additionalAzureAiConfigs = [
  {
    code: 'ai-050',
    title: 'Develop Generative AI Solutions with Azure OpenAI Service',
    domain: 'Azure OpenAI & Generative AI Solutions',
    topics: ['Azure OpenAI Studio', 'Model Deployments', 'Prompt Engineering', 'API Integrations']
  },
  {
    code: 'ai-3002',
    title: 'Create Generative AI Solutions with Azure OpenAI',
    domain: 'Azure OpenAI Fine-Tuning & Advanced Endpoints',
    topics: ['Fine-Tuning', 'Embeddings', 'Content Filtering', 'Token Optimization']
  },
  {
    code: 'ai-3003',
    title: 'Build Natural Language Solutions with Azure AI Services',
    domain: 'Azure AI Language & NLP Solutions',
    topics: ['Sentiment Analysis', 'Key Phrase Extraction', 'PII Detection', 'Conversational Language Understanding']
  },
  {
    code: 'ai-3004',
    title: 'Build Computer Vision Solutions with Azure AI Vision',
    domain: 'Azure Computer Vision & Custom Vision',
    topics: ['Image Analysis', 'Face API', 'OCR & Read API', 'Spatial Analysis']
  },
  {
    code: 'ai-3016',
    title: 'Develop Copilots with Azure AI Studio',
    domain: 'Azure AI Studio Hubs, Projects & Copilots',
    topics: ['Azure AI Studio', 'Prompt Flow', 'Copilot Development', 'Model Catalog']
  },
  {
    code: 'ai-3017',
    title: 'Secure and Govern AI Solutions in Microsoft Azure',
    domain: 'AI Governance, Security & Content Safety',
    topics: ['Content Safety', 'Responsible AI Metrics', 'Jailbreak Detection', 'Entra ID Auth']
  },
  {
    code: 'ai-3018',
    title: 'Build Agentic AI Workflows with Semantic Kernel & Azure OpenAI',
    domain: 'Semantic Kernel & AI Agent Engineering',
    topics: ['Semantic Kernel SDK', 'Plugins & Native Functions', 'Planners', 'Vector Memory']
  },
  {
    code: 'ai-3019',
    title: 'Azure AI Search & Advanced RAG Architecture',
    domain: 'Advanced RAG & Vector Search Engineering',
    topics: ['Hybrid Search', 'Vector Search', 'Semantic Ranker', 'Chunking Strategies']
  },
  {
    code: 'ai-3020',
    title: 'Custom Model Fine-Tuning & Deployment on Azure AI',
    domain: 'Model Customization, LoRA & Specialized Training',
    topics: ['Fine-Tuning LLMs', 'LoRA / QLoRA', 'Custom Inference Containers', 'Triton Server']
  },
  {
    code: 'ai-3021',
    title: 'Enterprise MLOps & LLMOps on Microsoft Azure',
    domain: 'MLOps & LLMOps Automation Pipelines',
    topics: ['CI/CD Pipelines for AI', 'Model Registry', 'Data & Concept Drift', 'LLM Evaluation']
  },
  {
    code: 'ai-3022',
    title: 'Azure AI Document Intelligence & Knowledge Mining',
    domain: 'Document Extraction & Knowledge Mining',
    topics: ['Prebuilt Models', 'Custom Document Models', 'Layout Analysis', 'Table Extraction']
  },
  {
    code: 'ai-3023',
    title: 'Azure AI Speech & Real-Time Multimodal Voice',
    domain: 'Speech Recognition, Synthesis & Voice AI',
    topics: ['Speech-to-Text', 'Text-to-Speech', 'Custom Neural Voice', 'Real-Time Translation']
  },
  {
    code: 'ai-3024',
    title: 'Azure AI Bot Service & Conversational AI Engineering',
    domain: 'Bot Framework & Multi-Channel Chatbots',
    topics: ['Bot Framework SDK', 'Bot Composer', 'Adaptive Cards', 'Channel Integration']
  },
  {
    code: 'ai-3025',
    title: 'Azure AI Content Safety & Responsible AI Engineering',
    domain: 'Content Moderation & Harm Prevention',
    topics: ['Harm Categories', 'Prompt Shields', 'Protected Material Detection', 'Groundedness']
  },
  {
    code: 'ai-3026',
    title: 'Multi-Modal GenAI on Azure (GPT-4o, DALL-E, Whisper, Vision)',
    domain: 'Multimodal Generative Models & Media Processing',
    topics: ['GPT-4o Vision', 'DALL-E 3', 'Whisper Transcription', 'Video Indexer']
  },
  {
    code: 'ai-3027',
    title: 'Enterprise AI Architecture & Hub-and-Spoke Governance',
    domain: 'Enterprise AI Landing Zones & APIM Gateways',
    topics: ['AI Landing Zones', 'APIM AI Gateway', 'Token Rate Limiting', 'High Availability']
  },
  {
    code: 'ai-3028',
    title: 'Vector Search, Hybrid Search & Embeddings with Azure AI Search and Cosmos DB',
    domain: 'Vector Databases, Indexing & Embeddings',
    topics: ['text-embedding-3', 'HNSW vs IVF Indexing', 'Cosmos DB Vector Search', 'GraphRAG']
  },
  {
    code: 'ai-3029',
    title: 'Microsoft Copilot Studio & Azure AI Foundry Integration',
    domain: 'Copilot Studio & Custom Copilot Engineering',
    topics: ['Copilot Studio Topics', 'Generative Answers', 'AI Foundry Plugins', 'Power Platform']
  },
  {
    code: 'ai-3030',
    title: 'Azure Databricks Machine Learning & Generative AI Solutions',
    domain: 'Databricks ML, Unity Catalog & Mosaic AI',
    topics: ['Databricks MLflow', 'Mosaic AI', 'Feature Store', 'Unity Catalog Governance']
  },
  {
    code: 'ai-3031',
    title: 'Prompt Flow & LLM Evaluation Framework in Azure AI',
    domain: 'Prompt Flow Orchestration & Systematic LLM Evaluation',
    topics: ['Standard Flow', 'Evaluation Flow', 'Groundedness Metric', 'Relevance & Coherence']
  },
  {
    code: 'ai-3032',
    title: 'Small Language Models (SLMs) - Phi-3 & Phi-4 Deployment on Azure',
    domain: 'SLMs, Edge AI & Lightweight Model Deployment',
    topics: ['Phi-3 Mini / Medium', 'Phi-4 Multimodal', 'ONNX Runtime', 'Edge & Mobile AI']
  }
];

function generateSpecializedQuestions(config) {
  const qList = [];
  const domain = config.domain;
  const topics = config.topics;

  const templates = [
    {
      q: (c, t) => `What is the primary architectural best practice when deploying ${c.title} in an enterprise production environment?`,
      opts: [
        'Enforcing private network endpoints, Managed Identity authentication, and systematic telemetry via Azure Monitor / Application Insights',
        'Deploying on public IP endpoints with shared static API keys in source code',
        'Disabling all content safety and rate limiting filters to maximize raw throughput',
        'Running all workloads on unmonitored spot compute instances without backups'
      ],
      correct: 0,
      exp: (c, t) => `Enterprise deployment for ${c.title} requires robust security foundations: Private Endpoints, Entra ID RBAC without hardcoded keys, and complete observability through Azure Monitor.`
    },
    {
      q: (c, t) => `Which core capability in ${t[0]} enables scalable and reliable execution of AI workloads?`,
      opts: [
        `Automated scaling, enterprise-grade SLA compliance, and native integration with the Azure AI ecosystem`,
        'Manual daily server reboots during business hours',
        'Storing credentials in client-side localStorage cookies',
        'Converting all requests into uncompressed WAV files'
      ],
      correct: 0,
      exp: (c, t) => `${t[0]} provides high availability, auto-scaling, and deep integration with Azure management and security services.`
    },
    {
      q: (c, t) => `When configuring ${t[1]} for high-throughput production workloads, what strategy avoids HTTP 429 (Too Many Requests) errors?`,
      opts: [
        'Implementing exponential backoff with jitter in client SDKs and configuring Azure API Management (APIM) token bucket rate limiting',
        'Disabling retries completely to fail fast',
        'Sending all requests simultaneously on a single TCP connection without pacing',
        'Increasing client-side timeout to 10 hours'
      ],
      correct: 0,
      exp: (c, t) => `Handling 429 throttling requires client-side exponential backoff algorithms and centralized API gateway policies for token quota management.`
    },
    {
      q: (c, t) => `How does ${t[2]} ensure compliance with Microsoft Responsible AI and security standards?`,
      opts: [
        'By applying automated safety filters, evaluating groundedness metrics, and logging audit events to Log Analytics',
        'By deleting all audit trails automatically every 10 minutes',
        'By allowing arbitrary code execution from untrusted public inputs',
        'By bypassing all role-based access control policies'
      ],
      correct: 0,
      exp: (c, t) => `Compliance in ${t[2]} is maintained through automated content safety filtering, groundedness verification, and secure audit logging.`
    },
    {
      q: (c, t) => `In the context of ${c.title}, what is the main benefit of using ${t[3]}?`,
      opts: [
        `Providing targeted, domain-specific capabilities that boost end-to-end accuracy, latency efficiency, and developer productivity`,
        'Requiring no compute resources or storage',
        'Bypassing all network firewall restrictions',
        'Replacing all relational databases in the enterprise'
      ],
      correct: 0,
      exp: (c, t) => `${t[3]} delivers optimized domain solutions designed to enhance accuracy, throughput, and system reliability.`
    },
    {
      q: (c, t) => `Which metric is most critical when evaluating real-time conversational AI performance in ${c.title}?`,
      opts: [
        'Time-To-First-Token (TTFT), end-to-end latency, and response groundedness',
        'Number of CSS files in the frontend repository',
        'Physical hard drive rotation speed',
        'The length of the resource group name'
      ],
      correct: 0,
      exp: (c, t) => `Generative AI response quality depends on low Time-To-First-Token (TTFT) latency, predictable end-to-end duration, and grounded, hallucination-free output.`
    },
    {
      q: (c, t) => `How do you implement cost governance and budget alerting for ${c.title} across multiple development teams?`,
      opts: [
        'Applying Azure Resource Tags (CostCenter, Environment), setting Azure Cost Management budget alerts, and assigning TPM (Tokens Per Minute) quotas per deployment',
        'Disabling all billing notifications in the Azure portal',
        'Using a single shared subscription for all enterprise departments without tagging',
        'Permitting unlimited unmetered quota allocations to all users'
      ],
      correct: 0,
      exp: (c, t) => `Cost governance requires explicit resource tagging, automated budget alerts in Cost Management, and strict TPM/RPM quota allocations.`
    },
    {
      q: (c, t) => `What role does automated evaluation play during continuous delivery (CI/CD) for ${c.title}?`,
      opts: [
        'Running systematic test datasets against custom evaluator metrics (Groundedness, Relevance, Fluency, Similarity) before deploying prompt or model updates to production',
        'Compiling Python code directly into Java bytecode',
        'Creating random user accounts on each git push',
        'Sending automated marketing emails to customers'
      ],
      correct: 0,
      exp: (c, t) => `CI/CD for AI workloads requires evaluating regression across groundedness, relevance, and safety metrics before promoting changes to production.`
    },
    {
      q: (c, t) => `When integrating ${c.title} with existing enterprise data stores, which pattern minimizes latency while preserving data freshness?`,
      opts: [
        'Hybrid Retrieval-Augmented Generation (RAG) combining keyword BM25 search, dense vector embeddings, and semantic re-ranking',
        'Re-training the foundation model from scratch every 15 minutes',
        'Copying the entire multi-terabyte database into the prompt context window',
        'Using unindexed plain text files stored on local FTP servers'
      ],
      correct: 0,
      exp: (c, t) => `Hybrid RAG delivers real-time access to fresh enterprise knowledge by combining keyword, vector, and semantic ranking without re-training foundation models.`
    },
    {
      q: (c, t) => `Which identity and access management (IAM) role provides least-privilege permission to invoke AI models without allowing administrative configuration changes?`,
      opts: [
        'Cognitive Services User / Azure AI Inference Deployment Operator',
        'Owner',
        'User Access Administrator',
        'Contributor on the Root Management Group'
      ],
      correct: 0,
      exp: (c, t) => `The 'Cognitive Services User' role grants read and inference invocation permissions without granting permission to create, delete, or reconfigure resources.`
    }
  ];

  for (let i = 0; i < templates.length; i++) {
    const tmpl = templates[i];
    qList.push({
      id: `${config.code.replace(/[^a-z0-9]/g, '')}-${String(i + 1).padStart(3, '0')}`,
      question: tmpl.q(config, topics),
      type: 'single-choice',
      options: tmpl.opts,
      correctAnswer: tmpl.correct,
      explanation: tmpl.exp(config, topics),
      topic: topics[i % topics.length],
      source: 'static'
    });
  }

  return {
    certificationId: config.code,
    title: `${config.code.toUpperCase()}: ${config.title}`,
    questions: qList
  };
}

for (const cfg of additionalAzureAiConfigs) {
  azureAiExams.push(generateSpecializedQuestions(cfg));
}

console.log(`Writing ${anthropicExams.length} Anthropic exams + ${azureAiExams.length} Azure AI exams to data/...`);

const allNewExams = [...anthropicExams, ...azureAiExams];

// Output layout: data/{vendor}/{foundational|professional}/{certificationId}-questions.json
const FOUNDATIONAL_IDS = new Set(['anthropic-prompt-eng', 'anthropic-claude-api', 'ai-900']);

for (const exam of allNewExams) {
  const vendor = exam.certificationId.startsWith('anthropic-') ? 'anthropic' : 'microsoft';
  const level = FOUNDATIONAL_IDS.has(exam.certificationId) ? 'foundational' : 'professional';
  const outDir = path.join(dataDir, vendor, level);
  fs.mkdirSync(outDir, { recursive: true });
  const filePath = path.join(outDir, `${exam.certificationId}-questions.json`);
  fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), 'utf-8');
  console.log(`✔ Saved ${exam.certificationId} (${exam.questions.length} questions)`);
}

console.log('All exam question banks generated successfully!');
