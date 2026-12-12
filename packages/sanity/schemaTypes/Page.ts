import { MdEditDocument } from "react-icons/md"

type LayoutContext = { document?: { layout?: string } }

export default {
    title: 'Page',
    name: 'page',
    type: 'document',
    icon: MdEditDocument,
    groups: [
        {
            name: 'en',
            title: 'English',
        },
        {
            name: 'se',
            title: 'Swedish',
        },
    ],
    initialValue: {
        layout: "text-and-image",
        videoAspectRatio: "16-9"
    },
    fields: [
        {
            title: 'Title (Swedish)',
            name: 'title_se',
            type: 'string',
            group: 'se',
            validation: (Rule: any) => Rule.required()
        },
        {
            title: 'Title (English)',
            name: 'title_en',
            type: 'string',
            group: 'en',
            validation: (Rule: any) => Rule.required()
        },
        {
            title: 'Main image',
            description: 'Shown in frontpage timeline and, depending on layout option, in the pop-up', 
            name: 'mainImage',
            type: 'image',
        },
        {
            title: 'Layout',
            name: 'layout',
            description: 'Determines what is shown in the pop-up',
            type: 'string',
            options: {
                layout: "radio",
                list: [
                    { title: 'Text and image', value: 'text-and-image' },
                    { title: 'Only image', value: 'only-image' },
                    { title: 'Only text', value: 'only-text' },
                    { title: 'Video', value: 'video' },
                    { title: 'Audio', value: 'audio' },
                    { title: 'Audio and image', value: 'audio-and-image' }
                ],
            },
            validation: (Rule: any) => Rule.required()
        },
        {
            title: 'Video url',
            description: 'URL for vimeo or youtube video.',
            name: 'videoUrl',
            type: 'url',
            hidden: ({document}: LayoutContext) => document?.layout !== 'video'
        },
        {
            title: 'Video aspect ratio',
            name: 'videoAspectRatio',
            type: 'string',
            options: {
                layout: "radio",
                list: [
                    { title: '16:9', value: '16-9' },
                    { title: '4:3', value: '4-3' },
                ],
            },
            hidden: ({document}: LayoutContext) => document?.layout !== 'video'        
        },
        {
            title: 'Audio file (mp3 format)',
            name: 'audioFile',
            type: 'file',
            options: {
                accept: 'audio/*',
            },
            hidden: ({document}: LayoutContext) => !['audio', 'audio-and-image'].includes(document?.layout ?? "")
        },
        {
            title: "Audio title",
            name: "audioTitle",
            type: "string",
            hidden: ({document}: LayoutContext) => !['audio', 'audio-and-image'].includes(document?.layout ?? "")
        },
        {
            title: 'Content (Swedish)',
            name: 'content_se',
            type: 'contentEditor',
            group: 'se',
            hidden: ({document}: LayoutContext) => !['text-and-image', 'only-text'].includes(document?.layout ?? "")
        },
        {
            title: 'Content (English)',
            name: 'content_en',
            type: 'contentEditor',
            group: 'en',
            hidden: ({document}: LayoutContext) => !['text-and-image', 'only-text'].includes(document?.layout ?? "")
        },
        {
            title: 'Slug',
            name: 'slug',
            type: 'slug',
            options: {
                source: 'title_en',
                maxLength: 96,
            },
            validation: (Rule: any) => Rule.required()
        }
    ],
}
