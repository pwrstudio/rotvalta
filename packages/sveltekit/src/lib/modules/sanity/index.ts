import { createClient } from "@sanity/client"
import { toHTML, uriLooksSafe, type PortableTextHtmlComponents } from '@portabletext/to-html'
import { createImageUrlBuilder } from '@sanity/image-url'
import { SANITY_ID } from "#lib/constants/index.ts";

export const client = createClient({
    projectId: SANITY_ID,
    dataset: 'production',
    token: '', // or leave blank to be anonymous user
    useCdn: false, // `false` if you want to ensure fresh data
    apiVersion: '2024-09-09',
})

export const renderBlockText = (blocks: any) =>
    toHTML(blocks ?? [], { components, onMissingComponent: false })

export const toPlainText = (blocks: any[]) => {
    return (
        blocks
            .map((block: { _type: string; children?: { text: string }[] }) => {
                if (block._type !== 'block' || !block.children) {
                    return ''
                }
                return block.children.map((child: { text: string }) => child.text).join('')
            })
            .join('\n\n')
    )
}

const builder = createImageUrlBuilder(client)

export const urlFor = (source: any) => builder.image(source)

const HTML_ESCAPES: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;'
}

// The library's own escapeHTML also turns runs of spaces into &nbsp;, which we don't want.
const escapeHTML = (str: string) => str.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])

const components: Partial<PortableTextHtmlComponents> = {
    escapeHTML,
    marks: {
        link: ({ children, value }) => {
            const href = value?.href ?? ''
            return uriLooksSafe(href)
                ? `<a target="_blank" rel="noreferrer" href="${escapeHTML(href)}">${children}</a>`
                : children
        }
    },
    block: ({ children, value }) => {
        const style = value.style || 'normal'
        return style === 'blockquote'
            ? `<blockquote>${children}</blockquote>`
            : `<p class="${escapeHTML(style)}">${children}</p>`
    },
    types: {
        horizontalRule: ({ value }) => (value.spacer ? '<hr class="my-8"/>' : '<hr/>')
    }
}

export const loadData = async (query: string, params: any) => {
    try {
        const res = await client.fetch(query, params)
        if (res === null) {
            return Promise.reject(new Error("404"));
        }
        return res
    } catch (err) {
        return Promise.reject(new Error("404"));
    }
}
