/**
 * jobmarket core: a forwarding client for the hosted
 * MCP server at https://api.headcountlabs.com/mcp/public.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://api.headcountlabs.com/mcp/public
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `jobmarket error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://api.headcountlabs.com/mcp/public";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/jobmarket.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "search_docs",
    "title": "Search the Headcount Labs docs",
    "description": "Ask a question about Headcount Labs (filters, limits, MCP setup, errors) and get the best-matching sections of the headcountlabs.com docs, each with its URL. Works without an account.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "question": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500,
          "description": "The question argument for search_docs. Type: string."
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 10,
          "default": 5,
          "description": "The limit argument for search_docs. Type: integer. Default: 5."
        }
      },
      "required": [
        "question"
      ],
      "additionalProperties": false,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "search_jobs",
    "title": "Search jobs",
    "description": "Search current job postings by keyword, title, company, place, pay, date and more. No account needed. Call list_fields to find the filter names. Country and employment_type accept comma-separated values or arrays and match any listed value. Pages return up to 50 jobs (limit, default 10), or up to 10 jobs when descriptions is \"full\"; a larger limit is refused. Pass next_cursor as cursor to see the next page. One search shows up to 250 jobs in total (the last page is shortened to fit), so narrow it with filters to find the right ones; count_jobs tells you how many jobs match without listing them. sort is relevance (best match) or updated (most recently updated). By default each job is a compact summary: rank, job_id, job_ad (the employer-written title, employer and a 200-character snippet of the description), company_id, locations, work_arrangement, pay (min, max, currency, period), posted_at, first_seen_at, posting_url and apply_url. For every field of each job pass view: \"full\" (descriptions cut to 400 characters, or descriptions: \"full\" for the whole text), name the top-level properties you need in fields (job_id is always included), or call get_job for one job. You choose how much description each job gets: descriptions: \"snippet\" (the default) gives a short preview and allows up to 50 jobs per page; descriptions: \"full\" gives the whole text but allows only 10 jobs per page. To read the full text of just a few jobs, search with snippets, then call get_job on the ones you want. Leave description out of fields to drop it entirely. For job titles, title matches the words as one phrase in that order, so \"senior software engineer\" misses \"Software Engineer, Senior\"; title_advanced matches words in any order with AND, OR and NOT, for example senior AND (\"software engineer\" OR \"software developer\"), and usually finds more.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "filters": {
          "type": "object",
          "properties": {
            "q": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 200
                },
                {
                  "type": "number"
                },
                {
                  "type": "boolean"
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  },
                  "maxItems": 10
                }
              ],
              "description": "Words matched against title and description, ranked by relevance. Every word must match; for a list of skills where any may match, use description_advanced with OR, for example python OR sql OR \"data analysis\"."
            },
            "title_advanced": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ]
            },
            "description_advanced": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "title": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Words in the job title."
            },
            "company": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Company name."
            },
            "company_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "location": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "state": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "US state, two letters (CA) or full name."
            },
            "country": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 16384
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  }
                }
              ],
              "description": "One or more two-letter country codes, comma-separated or as an array (US,CA)."
            },
            "msa": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "near": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "A US place to search around: a ZIP code (78701), a city with its state (Austin, TX), or latitude,longitude. Use with radius_miles."
            },
            "radius_miles": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Miles from near, 1-100 (default 25)."
            },
            "work_arrangement": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "remote, hybrid or in_person; comma-separate several."
            },
            "remote_type": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "employment_type": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 16384
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  }
                }
              ],
              "description": "One or more employment type values, comma-separated or as an array."
            },
            "source": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "exclude_source": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "description": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "city": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "City name."
            },
            "source_type": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "source_class": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posting_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "source_posting_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posting_status": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "stale": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "company_linked": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_description": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_location": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_pay": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_posting_url": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_application_url": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "pay_currency": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "pay_min": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Lowest yearly pay, in pay_currency (default USD). Hourly pay is about yearly / 2,080, so $45 an hour is about 93,600."
            },
            "pay_max": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "first_seen_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "updated_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "curated_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "last_fetch_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "last_fetch_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "application_check": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "application_check_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "job_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "currentness": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "active": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posted_since": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Date (YYYY-MM-DD) or ISO time; jobs posted on or after it."
            },
            "posted_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "published_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "first_seen_since": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Date (YYYY-MM-DD) or ISO time; jobs we first found on or after it. For a daily check for new jobs, pass the time of the last check."
            },
            "updated_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "curated_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "remote": {
              "type": "boolean",
              "description": "true is the same as work_arrangement=remote."
            }
          },
          "additionalProperties": false,
          "default": {},
          "description": "The filters argument for search_jobs. Type: object. Default: {}."
        },
        "fields": {
          "anyOf": [
            {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            },
            {
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "job_id",
                  "currentness",
                  "stale",
                  "company_id",
                  "employer_name",
                  "title",
                  "description",
                  "work_arrangement",
                  "locations",
                  "job_first_seen_at",
                  "curated_at",
                  "job_updated_at",
                  "postings",
                  "company"
                ]
              },
              "minItems": 1
            }
          ],
          "description": "Top-level job properties as a comma-separated string or field array; job_id is always included."
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 50,
          "default": 10,
          "description": "Jobs per page, 1-50 (1-10 when descriptions is \"full\"). Default 10."
        },
        "cursor": {
          "type": "string",
          "minLength": 1,
          "maxLength": 4096,
          "description": "The next_cursor from the previous result, to see the next page."
        },
        "sort": {
          "type": "string",
          "enum": [
            "relevance",
            "updated"
          ],
          "description": "The sort argument for search_jobs. Type: string. One of: relevance, updated."
        },
        "descriptions": {
          "type": "string",
          "enum": [
            "snippet",
            "full"
          ],
          "default": "snippet",
          "description": "snippet (default): a short preview of each description, up to 50 jobs per page. full: the whole text, up to 10 jobs per page."
        },
        "view": {
          "type": "string",
          "enum": [
            "compact",
            "full"
          ],
          "default": "compact",
          "description": "compact (default): one short summary per job. full: every field of every job, as the REST API returns it."
        }
      },
      "additionalProperties": false,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "get_job",
    "title": "Get job details",
    "description": "Get a job by its job_id. No account needed. By default the answer has the same compact shape search_jobs returns (rank 1, job_id, job_ad, company_id, locations, work_arrangement, pay, posted_at, first_seen_at, posting_url, apply_url) with the whole description in job_ad.description, currentness, stale and last_checked_at (is it still open, and when was it last checked), and every linked posting in postings (status, last_fetched_at, application_check). Pass view: \"full\" for every field as the REST API returns it. Use fields to select top-level job properties; job_id is always included.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "job_id": {
          "type": "string",
          "format": "uuid",
          "description": "The job id argument for get_job. Type: string."
        },
        "fields": {
          "anyOf": [
            {
              "type": "string",
              "minLength": 1,
              "maxLength": 200
            },
            {
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "job_id",
                  "currentness",
                  "stale",
                  "company_id",
                  "employer_name",
                  "title",
                  "description",
                  "work_arrangement",
                  "locations",
                  "job_first_seen_at",
                  "curated_at",
                  "job_updated_at",
                  "postings",
                  "company"
                ]
              },
              "minItems": 1
            }
          ],
          "description": "Top-level job properties as a comma-separated string or field array; job_id is always included."
        },
        "view": {
          "type": "string",
          "enum": [
            "compact",
            "full"
          ],
          "default": "compact",
          "description": "compact (default): the same summary search_jobs returns, plus the whole description, whether the job is still open, when it was last checked, and the linked postings. full: every field of the job, as the REST API returns it."
        }
      },
      "required": [
        "job_id"
      ],
      "additionalProperties": false,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "count_jobs",
    "title": "Count jobs",
    "description": "Count the current jobs matching the filters, without listing them. This is the live count: it reads the job database as it is now, so use it for \"how many jobs\" and \"which employers are hiring\" questions, and prefer its numbers over market_lookup and market_breakdown, which read a daily snapshot. No account needed. To answer \"which companies are hiring for X\" or \"how are these jobs split by ...\", pass group_by: employer (company works too), work_arrangement (remote, hybrid or in_person), title, state (US), city (metro works too), country or employment_type. The answer then also has group_by, groups (the top 25 values by number of matching jobs, each with value and jobs), groups_from_jobs (how many matching jobs were grouped, at most 1,000, taken in the default list order), groups_sampled (true when more jobs matched than were grouped, so the counts are from a sample) and groups_unknown_jobs (grouped jobs with no known value). A job with several locations or postings can count under more than one value. group_by employer keeps its own keys: employers (each with employer_name, company_id and jobs), employers_from_jobs, employers_sampled and employers_unknown_jobs. When a filter is too broad to count exactly in time, count is an estimate: the answer then has count_is_estimate: true, count_margin (the 95% range either side of count) and count_note.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "filters": {
          "type": "object",
          "properties": {
            "q": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 200
                },
                {
                  "type": "number"
                },
                {
                  "type": "boolean"
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  },
                  "maxItems": 10
                }
              ],
              "description": "Words matched against title and description, ranked by relevance. Every word must match; for a list of skills where any may match, use description_advanced with OR, for example python OR sql OR \"data analysis\"."
            },
            "title_advanced": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ]
            },
            "description_advanced": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "title": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Words in the job title."
            },
            "company": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Company name."
            },
            "company_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "location": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "state": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "US state, two letters (CA) or full name."
            },
            "country": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 16384
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  }
                }
              ],
              "description": "One or more two-letter country codes, comma-separated or as an array (US,CA)."
            },
            "msa": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "near": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "A US place to search around: a ZIP code (78701), a city with its state (Austin, TX), or latitude,longitude. Use with radius_miles."
            },
            "radius_miles": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Miles from near, 1-100 (default 25)."
            },
            "work_arrangement": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "remote, hybrid or in_person; comma-separate several."
            },
            "remote_type": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "employment_type": {
              "anyOf": [
                {
                  "type": "string",
                  "maxLength": 16384
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "maxLength": 200
                  }
                }
              ],
              "description": "One or more employment type values, comma-separated or as an array."
            },
            "source": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "exclude_source": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "description": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "city": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "City name."
            },
            "source_type": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "source_class": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posting_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "source_posting_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posting_status": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "stale": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "company_linked": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_description": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_location": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_pay": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_posting_url": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "has_application_url": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "pay_currency": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "pay_min": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Lowest yearly pay, in pay_currency (default USD). Hourly pay is about yearly / 2,080, so $45 an hour is about 93,600."
            },
            "pay_max": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "first_seen_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "updated_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "curated_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "last_fetch_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "last_fetch_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "application_check": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "application_check_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "job_id": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "currentness": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "active": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "posted_since": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Date (YYYY-MM-DD) or ISO time; jobs posted on or after it."
            },
            "posted_until": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "published_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "first_seen_since": {
              "anyOf": [
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/0"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/1"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/2"
                },
                {
                  "$ref": "#/properties/filters/properties/q/anyOf/3"
                }
              ],
              "description": "Date (YYYY-MM-DD) or ISO time; jobs we first found on or after it. For a daily check for new jobs, pass the time of the last check."
            },
            "updated_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "curated_since": {
              "$ref": "#/properties/filters/properties/title_advanced"
            },
            "remote": {
              "type": "boolean",
              "description": "true is the same as work_arrangement=remote."
            }
          },
          "additionalProperties": false,
          "default": {},
          "description": "The filters argument for count_jobs. Type: object. Default: {}."
        },
        "group_by": {
          "type": "string",
          "enum": [
            "employer",
            "company",
            "work_arrangement",
            "title",
            "state",
            "city",
            "metro",
            "country",
            "employment_type"
          ],
          "description": "Break the matching jobs down by employer (company), work_arrangement, title, state, city (metro), country or employment_type."
        }
      },
      "additionalProperties": false,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "market_lookup",
    "title": "Look up a job market figure",
    "description": "Job count, pay percentiles, share of jobs showing pay, remote/hybrid/in-person shares, posting age, new postings or top employers for up to two of title, place, company, seniority, employment_type and remote, such as the pay range for Registered Nurses in Texas. Leave metric out for every figure. Answers come from a daily snapshot of open US jobs and give their as_of date; for current job counts or the employers hiring right now, count_jobs is the live source. Cells with fewer than 30 jobs are left out. No account needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title; lookup, breakdown and negotiate match more than 6,000 titles. Same as role."
        },
        "role": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title such as \"Registered Nurse\" or \"Software Engineer\"; leave out for every job. Same as title."
        },
        "place": {
          "type": "string",
          "maxLength": 60,
          "description": "US (the default), a state code such as TX, a state name, a metro area such as \"Austin-Round Rock-Georgetown, TX\" or a city such as \"Austin, TX\" (cities and metros only for lookup, breakdown and negotiate)."
        },
        "company": {
          "type": "string",
          "maxLength": 120,
          "description": "An employer name (lookup and breakdown)."
        },
        "seniority": {
          "type": "string",
          "maxLength": 40,
          "description": "intern, entry, senior, lead, manager, director or executive, read from the job title (lookup, breakdown, negotiate)."
        },
        "employment_type": {
          "type": "string",
          "maxLength": 40,
          "description": "full_time, part_time, contract, temporary, internship or per_diem (lookup and breakdown)."
        },
        "remote": {
          "type": "string",
          "maxLength": 20,
          "description": "remote, hybrid or in_person (lookup and breakdown)."
        },
        "metric": {
          "type": "string",
          "maxLength": 30,
          "description": "lookup only: job_count, pay, pay_share, work_arrangement, posting_age, new_postings or top_employers; leave out for all of them."
        }
      },
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "market_breakdown",
    "title": "Rank a job market dimension",
    "description": "Rank the values of one dimension (by: title, state, metro, city, company, seniority, employment_type or remote) by jobs, pay or another figure, over all jobs or inside one filter, such as which states pay Software Engineers the most (by=state, title=Software Engineer, sort=pay_median). Answers come from a daily snapshot of open US jobs and give their as_of date; for current job counts or the employers hiring right now, count_jobs is the live source. Cells with fewer than 30 jobs are left out. No account needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "by": {
          "type": "string",
          "maxLength": 30,
          "description": "breakdown only: what to rank (title, state, metro, city, company, seniority, employment_type or remote; place means state)."
        },
        "sort": {
          "type": "string",
          "maxLength": 30,
          "description": "breakdown only: jobs (the default), pay_median, pay_p75, pay_p90, share_with_pay, remote_share, new_7_days or new_30_days."
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 50,
          "description": "breakdown rows or dimension values to return."
        },
        "title": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title; lookup, breakdown and negotiate match more than 6,000 titles. Same as role."
        },
        "role": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title such as \"Registered Nurse\" or \"Software Engineer\"; leave out for every job. Same as title."
        },
        "place": {
          "type": "string",
          "maxLength": 60,
          "description": "US (the default), a state code such as TX, a state name, a metro area such as \"Austin-Round Rock-Georgetown, TX\" or a city such as \"Austin, TX\" (cities and metros only for lookup, breakdown and negotiate)."
        },
        "company": {
          "type": "string",
          "maxLength": 120,
          "description": "An employer name (lookup and breakdown)."
        },
        "seniority": {
          "type": "string",
          "maxLength": 40,
          "description": "intern, entry, senior, lead, manager, director or executive, read from the job title (lookup, breakdown, negotiate)."
        },
        "employment_type": {
          "type": "string",
          "maxLength": 40,
          "description": "full_time, part_time, contract, temporary, internship or per_diem (lookup and breakdown)."
        },
        "remote": {
          "type": "string",
          "maxLength": 20,
          "description": "remote, hybrid or in_person (lookup and breakdown)."
        }
      },
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "salary_range",
    "title": "Salary range for a role",
    "description": "What salary to ask for: for a title, a place (default US) and an optional seniority, the 25th, 50th, 75th and 90th percentile of posted pay, the sample size and a plain recommendation. Answers come from a daily snapshot of open US jobs and give their as_of date; for current job counts or the employers hiring right now, count_jobs is the live source. Cells with fewer than 30 jobs are left out. No account needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "title": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title; lookup, breakdown and negotiate match more than 6,000 titles. Same as role."
        },
        "role": {
          "type": "string",
          "maxLength": 120,
          "description": "A standard job title such as \"Registered Nurse\" or \"Software Engineer\"; leave out for every job. Same as title."
        },
        "place": {
          "type": "string",
          "maxLength": 60,
          "description": "US (the default), a state code such as TX, a state name, a metro area such as \"Austin-Round Rock-Georgetown, TX\" or a city such as \"Austin, TX\" (cities and metros only for lookup, breakdown and negotiate)."
        },
        "seniority": {
          "type": "string",
          "maxLength": 40,
          "description": "intern, entry, senior, lead, manager, director or executive, read from the job title (lookup, breakdown, negotiate)."
        }
      },
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "market_dimensions",
    "title": "List market dimensions",
    "description": "List what market_lookup, market_breakdown and salary_range accept: the dimensions, how many values each has and the metrics; with dimension (and optionally q) the values of that dimension, such as the metro names. No account needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "dimension": {
          "type": "string",
          "maxLength": 30,
          "description": "dimensions only: list the values of this dimension."
        },
        "q": {
          "type": "string",
          "maxLength": 80,
          "description": "dimensions only: search the values of dimension."
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 50,
          "description": "breakdown rows or dimension values to return."
        }
      },
      "additionalProperties": true,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  },
  {
    "name": "list_fields",
    "title": "List job fields and filters",
    "description": "Find the search_jobs filters and the job fields that match some keywords, with each one's type and a short description. Pass words such as [\"pay\", \"remote\"]; no keywords lists everything. kind is filter (pass it in search_jobs filters) or field (a property of each returned job; postings[].x is a property of each linked posting). A field state is an object whose state says whether the source published the value (known), Atlas derived it, the source omitted it, or extraction failed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "keywords": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "maxItems": 20,
          "default": [],
          "description": "The keywords argument for list_fields. Type: array. Default: []."
        }
      },
      "additionalProperties": false,
      "$schema": "http://json-schema.org/draft-07/schema#"
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `jobmarket error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class JobmarketClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "jobmarket", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): JobmarketClient {
  return new JobmarketClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new JobmarketClient(deps).callTool(name, args);
}
