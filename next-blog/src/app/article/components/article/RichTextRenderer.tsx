'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface RichTextRendererProps {
  content: string
  className?: string
}

export function RichTextRenderer({ content, className }: RichTextRendererProps) {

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
        const level = node.attrs?.level || 1
        const HeadingComponent = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
        return (
          <HeadingComponent>
            {node.content?.map((child: any, index: number) => (
              <span key={index}>{renderNode(child)}</span>
            ))}
          </HeadingComponent>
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

