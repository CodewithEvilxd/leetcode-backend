import axios from "axios"

export const getJudge0LanguageId = (Language) => {
    const languageMap = {
        "PYTHON": "python3",
        "JAVA": "java",
        "JAVASCRIPT": "nodejs"
    }
    return languageMap[Language.toUpperCase()]
}

export const executeCode = async (script, language) => {
    try {
        const response = await axios.post('https://api.jdoodle.com/v1/execute', {
            script: script,
            language: getJudge0LanguageId(language),
            versionIndex: "0",
            clientId: process.env.JDOODLE_CLIENT_ID,
            clientSecret: process.env.JDOODLE_CLIENT_SECRET
        })

        return {
            output: response.data.output || "",
            status: response.data.statusCode === 200 ? "success" : "error",
            memory: response.data.memory,
            cpuTime: response.data.cpuTime,
            error: response.data.statusCode !== 200 ? response.data.output : null
        }
    } catch (error) {
        console.error('JDoodle API error:', error.response?.data || error.message)
        return {
            output: "",
            status: "error",
            error: "Code execution failed"
        }
    }
}

// Legacy functions for compatibility - now execute individually
export const submitBatch = async (submissions) => {
    const results = []

    for (const submission of submissions) {
        const result = await executeCode(submission.source_code, submission.language_id)
        results.push({
            source_code: submission.source_code,
            language_id: submission.language_id,
            stdout: result.output,
            stderr: result.error,
            status: { id: result.status === "success" ? 3 : 6 }, // 3=accepted, 6=compilation error
            time: result.cpuTime,
            memory: result.memory
        })
    }

    return results
}

export const pollBatchResults = async (tokens) => {
    // Since JDoodle executes synchronously, return the results directly
    // This function is kept for compatibility
    return tokens
}

export function getLanguageName(languageId){
    const LANGUAGE_NAMES = {
        "python3": "Python",
        "java": "Java",
        "nodejs": "JavaScript"
    }

    return LANGUAGE_NAMES[languageId] || "Unknown"
}