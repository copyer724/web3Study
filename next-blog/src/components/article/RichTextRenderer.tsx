'use client'

import { useMemo } from 'react'
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { lowlight } from 'lowlight'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'
import css from 'highlight.js/lib/languages/css'
import html from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

// 注册语言
lowlight.registerLanguage('javascript', javascript)
lowlight.registerLanguage('typescript', typescript)
lowlight.registerLanguage('python', python)
lowlight.registerLanguage('java', java)
lowlight.registerLanguage('css', css)
lowlight.registerLanguage('html', html)
lowlight.registerLanguage('json', json)

interface RichTextRendererProps {
  content: string
  className?: string
}

export function RichTextRenderer({ content, className }: RichTextRendererProps) {
  const html = useMemo(() => {
    try {
      const json = JSON.parse(content)
      return generateHTML(json, [
        StarterKit.configure({
          codeBlock: false,
        }),
        CodeBlockLowlight.configure({
          lowlight,
        }),
      ])
    } catch (error) {
      console.error('解析内容失败:', error)
      return ''
    }
  }, [content])

  // 处理代码块高亮
  const processedHtml = useMemo(() => {
    if (!html) return ''
    
    // 使用正则表达式提取代码块并替换为高亮组件
    // 这里我们使用一个简单的方案：先渲染HTML，然后在客户端处理代码块
    return html
  }, [html])

  // 解析JSON并渲染
  const renderContent = () => {
    try {
      const json = JSON.parse(content)
      return renderNode(json)
    } catch (error) {
      console.error('渲染内容失败:', error)
      return <div>内容解析失败</div>
    }
  }

  const renderNode = (node: any): React.ReactNode => {
    if (!node || typeof node !== 'object') return null

    switch (node.type) {
      case 'doc':
        return (
          <div className="prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl max-w-none dark:prose-invert">
            {node.content?.map((child: any, index: number) => (
              <div key={index}>{renderNode(child)}</div>
            ))}
          </div>
        )

      case 'paragraph':
        return (
          <p>
            {node.content?.map((child: any, index: number) => (
              <span key={index}>{renderNode(child)}</span>
            ))}
          </p>
        )

      case 'heading':
        const HeadingTag = `h${node.attrs?.level || 1}` as keyof JSX.IntrinsicElements
        return (
          <HeadingTag>
            {node.content?.map((child: any, index: number) => (
              <span key={index}>{renderNode(child)}</span>
            ))}
          </HeadingTag>
        )

      case 'text':
        let text = node.text || ''
        if (node.marks) {
          node.marks.forEach((mark: any) => {
            switch (mark.type) {
              case 'bold':
                text = <strong key={Math.random()}>{text}</strong>
                break
              case 'italic':
                text = <em key={Math.random()}>{text}</em>
                break
              case 'code':
                text = <code key={Math.random()} className="bg-muted px-1 py-0.5 rounded">{text}</code>
                break
            }
          })
        }
        return text

      case 'codeBlock':
        const language = node.attrs?.language || 'text'
        const code = node.content?.map((child: any) => child.text || '').join('') || ''
        return (
          <div className="my-4">
            <SyntaxHighlighter
              language={language}
              style={vscDarkPlus}
              customStyle={{
                borderRadius: '0.5rem',
                padding: '1rem',
              }}
            >
              {code}
            </SyntaxHighlighter>
          </div>
        )

      case 'bulletList':
        return (
          <ul>
            {node.content?.map((child: any, index: number) => (
              <li key={index}>{renderNode(child)}</li>
            ))}
          </ul>
        )

      case 'orderedList':
        return (
          <ol>
            {node.content?.map((child: any, index: number) => (
              <li key={index}>{renderNode(child)}</li>
            ))}
          </ol>
        )

      case 'listItem':
        return (
          <>
            {node.content?.map((child: any, index: number) => (
              <span key={index}>{renderNode(child)}</span>
            ))}
          </>
        )

      case 'blockquote':
        return (
          <blockquote className="border-l-4 border-muted pl-4 italic">
            {node.content?.map((child: any, index: number) => (
              <div key={index}>{renderNode(child)}</div>
            ))}
          </blockquote>
        )

      case 'hardBreak':
        return <br />

      default:
        return null
    }
  }

  return (
    <div className={className}>
      {renderContent()}
    </div>
  )
}

